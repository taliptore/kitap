const state = {
  status: null,
  activeJobId: null,
  pollTimer: null,
  currentProject: null,
  editingScene: null,
  autoCaptureActive: false,
  savingKeyInProgress: false,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const GEMINI_KEY_REGEX = /AIza[0-9A-Za-z_-]{33,42}/;

function showToast(msg, duration = 4000) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), duration);
}

async function api(path, options = {}) {
  const resp = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.detail || `İstek başarısız (${resp.status})`);
  }
  return data;
}

function populateModelSelect(selectedModel, availableModels) {
  const sel = $("#select-gemini-model");
  const currentVal = sel.value || "auto";
  const bestLabel = selectedModel || "gemini-3.8-flash";
  const models = Array.isArray(availableModels) && availableModels.length ? availableModels : [bestLabel];

  const optionsHtml = [
    `<option value="auto">Otomatik En Güncel (${escapeHtml(bestLabel)})</option>`,
    ...models.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`),
  ];
  sel.innerHTML = optionsHtml.join("");
  if ([...sel.options].some((o) => o.value === currentVal)) {
    sel.value = currentVal;
  }
  $("#txt-active-model").textContent = bestLabel;
}

/* Sistem ve Google Bağlantı Durumu */
async function loadSystemStatus() {
  try {
    const st = await api("/api/status");
    state.status = st;

    const ffDot = $("#pill-ffmpeg .dot");
    const ffTxt = $("#pill-ffmpeg .pill-text");
    if (st.ffmpeg_ready) {
      ffDot.className = "dot ok";
      ffTxt.textContent = "FFmpeg Hazır";
    } else {
      ffDot.className = "dot err";
      ffTxt.textContent = "FFmpeg Eksik";
    }

    $("#txt-encoder").textContent = st.encoder;
    if (st.oauth_redirect_uri) {
      $("#lbl-redirect-uri").textContent = st.oauth_redirect_uri;
    }

    populateModelSelect(st.selected_model, st.available_models);

    const apiDot = $("#dot-apikey");
    const apiTxt = $("#txt-apikey");
    const bar = $("#connected-account-bar");

    if (st.has_auth) {
      apiDot.className = "dot ok";
      if (st.google_user && st.google_user.email) {
        apiTxt.textContent = `Google: ${st.google_user.email}`;
        bar.innerHTML = `
          <span>✓ Bağlı Google Hesabı: <strong>${escapeHtml(st.google_user.email)}</strong> (${escapeHtml(st.selected_model)})</span>
          <button type="button" class="btn-outline-sm" id="btn-google-logout">Çıkış</button>
        `;
        bar.classList.remove("hidden");
        $("#btn-google-logout").onclick = async () => {
          await api("/api/auth/logout", { method: "POST" });
          showToast("Google oturumu kapatıldı.");
          await loadSystemStatus();
        };
      } else if (st.has_api_key) {
        apiTxt.textContent = `Gemini (${st.masked_api_key})`;
        bar.innerHTML = `<span>✓ Aktif Anahtar: <strong>${escapeHtml(st.masked_api_key)}</strong> • Model: <strong>${escapeHtml(st.selected_model)}</strong></span>`;
        bar.classList.remove("hidden");
      } else {
        apiTxt.textContent = `Google ADC Bağlı`;
        bar.innerHTML = `<span>✓ Google Yerel Oturumu Aktif • Model: <strong>${escapeHtml(st.selected_model)}</strong></span>`;
        bar.classList.remove("hidden");
      }
    } else {
      apiDot.className = "dot err";
      apiTxt.textContent = "Google / API Bağla";
      bar.classList.add("hidden");
      $("#apikey-drawer").classList.remove("hidden");
    }
  } catch (err) {
    showToast(`Durum okunamadı: ${err.message}`);
  }
}

/* Anahtarı Doğrula ve Otomatik Kaydet */
async function submitAndSaveApiKey(rawKey, sourceLabel = "Anahtar") {
  const match = String(rawKey || "").match(GEMINI_KEY_REGEX);
  const cleanKey = match ? match[0] : String(rawKey || "").trim();
  if (!cleanKey || state.savingKeyInProgress) return false;

  state.savingKeyInProgress = true;
  const btn = $("#btn-save-apikey");
  btn.disabled = true;
  btn.textContent = "Otomatik Taranıyor...";

  try {
    const res = await api("/api/settings/api-key", {
      method: "POST",
      body: JSON.stringify({ api_key: cleanKey, verify: true }),
    });
    state.autoCaptureActive = false;
    $("#auto-capture-hint").classList.add("hidden");
    $("#input-apikey").value = "";
    $("#apikey-drawer").classList.add("hidden");
    showToast(`${sourceLabel} otomatik bağlandı! Aktif model: ${res.selected_model}`, 5000);
    await loadSystemStatus();
    return true;
  } catch (err) {
    showToast(err.message, 6000);
    return false;
  } finally {
    state.savingKeyInProgress = false;
    btn.disabled = false;
    btn.textContent = "Doğrula ve Kaydet";
  }
}

/* Google OAuth 2.0 Popup Başlatıcı */
function openGoogleOAuthPopup() {
  const w = 540;
  const h = 660;
  const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
  const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
  window.open(
    "/api/auth/google/login",
    "DarkArchiveGoogleOAuth",
    `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`
  );
}

/* Projeler Listesi */
async function loadProjects(autoSelectFirst = false) {
  try {
    const projects = await api("/api/projects");
    const listEl = $("#projects-list");
    if (!projects.length) {
      listEl.innerHTML = `<div class="empty-muted">Henüz üretilmiş bir arşiv dosyası yok.</div>`;
      return;
    }

    listEl.innerHTML = projects
      .map((p) => {
        const isAct = state.currentProject && state.currentProject.project_id === p.project_id ? "active" : "";
        const thumb = p.thumbnail_url
          ? `<img class="proj-thumb" src="${p.thumbnail_url}" alt="" />`
          : `<div class="proj-thumb" style="display:grid;place-items:center;font-size:10px;color:#8f98ab;">16:9</div>`;
        const vidBadge = p.has_video ? `<span class="badge-ok">● MP4 Hazır</span>` : `<span>Taslak Senaryo</span>`;
        return `
          <div class="project-item ${isAct}" data-slug="${p.project_id}">
            ${thumb}
            <div class="proj-item-meta">
              <div class="proj-item-title">${escapeHtml(p.episode_title_tr)}</div>
              <div class="proj-item-sub">
                <span>${p.total_scenes} sahne</span>
                <span>•</span>
                ${vidBadge}
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".project-item").forEach((el) => {
      el.addEventListener("click", () => selectProject(el.dataset.slug));
    });

    if (autoSelectFirst && !state.currentProject && projects.length > 0) {
      await selectProject(projects[0].project_id);
    }
  } catch (err) {
    console.error(err);
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Proje Detayı Gösterimi */
async function selectProject(slug) {
  try {
    const proj = await api(`/api/projects/${encodeURIComponent(slug)}`);
    state.currentProject = proj;

    $("#empty-stage").classList.add("hidden");
    $("#project-view").classList.remove("hidden");

    $("#proj-id-badge").textContent = proj.project_id;
    $("#proj-stats-badge").textContent = `${proj.total_scenes} sahne • ${proj.total_words} kelime`;
    $("#proj-title").textContent = proj.episode_title_tr;
    $("#proj-summary").textContent = proj.youtube_summary_tr || proj.core_topic;

    if (proj.has_video && proj.master_video_url) {
      $("#no-video-callout").classList.add("hidden");
      $("#players-grid").classList.remove("hidden");
      $("#manifest-panel").classList.remove("hidden");

      const vMaster = $("#video-master");
      if (vMaster.getAttribute("src") !== proj.master_video_url) {
        vMaster.src = proj.master_video_url;
      }
      $("#dl-master").href = proj.master_video_url;

      const vShorts = $("#video-shorts");
      if (proj.shorts_video_url) {
        if (vShorts.getAttribute("src") !== proj.shorts_video_url) {
          vShorts.src = proj.shorts_video_url;
        }
        $("#dl-shorts").href = proj.shorts_video_url;
      }

      const mf = proj.manifest || {};
      $("#txt-yt-chapters").textContent = mf.youtube_description_chapters || "00:00 Giriş";
      const slots = mf.recommended_manual_mid_roll_slots || [];
      const midEl = $("#midroll-badges");
      const eligBadge = mf.mid_roll_eligible_8min_plus
        ? `<span class="mono-tag" style="border-color:#3fbf7f;color:#3fbf7f;">8+ DK MID-ROLL AKTİF (${mf.total_duration_formatted || ""})</span>`
        : `<span class="mono-tag">Toplam Süre: ${mf.total_duration_formatted || mf.total_duration_sec + " sn"}</span>`;

      midEl.innerHTML =
        eligBadge +
        slots
          .map((s) => `<span class="mono-tag">Reklam Molası: ${s.timestamp} (${s.seconds}s)</span>`)
          .join("");
    } else {
      $("#no-video-callout").classList.remove("hidden");
      $("#players-grid").classList.add("hidden");
      $("#manifest-panel").classList.add("hidden");
    }

    renderStoryboard(proj);
    loadProjects(false);
  } catch (err) {
    showToast(`Proje yüklenemedi: ${err.message}`);
  }
}

function renderStoryboard(proj) {
  const chapters = (proj.payload && proj.payload.chapters) || [];
  const container = $("#storyboard-container");

  container.innerHTML = chapters
    .map((ch) => {
      const scenesHtml = (ch.scenes || [])
        .map((sc) => {
          const imgPart = sc.image_url
            ? `<img src="${sc.image_url}" alt="Sahne ${sc.scene_index}" loading="lazy" />`
            : `<div class="scene-img-placeholder">Görsel Henüz Üretilmedi</div>`;
          const stampPart = sc.archival_stamp_tr
            ? `<div class="stamp-overlay">${escapeHtml(sc.archival_stamp_tr)}</div>`
            : "";
          const audioPart = sc.audio_url
            ? `<audio class="scene-audio" controls preload="none" src="${sc.audio_url}"></audio>`
            : "";

          return `
            <div class="scene-card">
              <div class="scene-img-wrap">
                ${imgPart}
                ${stampPart}
              </div>
              <div class="scene-body">
                <div class="scene-meta-row">
                  <span>SAHNE ${String(sc.scene_index).padStart(2, "0")} • ${sc.ffmpeg_camera_preset}</span>
                  <button
                    class="btn-outline-sm btn-edit-scene"
                    data-act="${ch.act_number}"
                    data-scene="${sc.scene_index}"
                  >Düzenle</button>
                </div>
                <p class="scene-tts">${escapeHtml(sc.tts_text)}</p>
                ${audioPart}
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <div class="act-block">
          <div class="act-head">
            <span class="panel-kicker">BÖLÜM ${ch.act_number} ${ch.place_mid_roll_after_act ? "• [BÖLÜM SONU MID-ROLL NOKTASI]" : ""}</span>
            <h3>${escapeHtml(ch.chapter_title_tr)}</h3>
          </div>
          <div class="scenes-grid">${scenesHtml}</div>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".btn-edit-scene").forEach((btn) => {
    btn.addEventListener("click", () => {
      openSceneModal(Number(btn.dataset.act), Number(btn.dataset.scene));
    });
  });
}

/* Canlı İşlem Takibi */
function startJobPolling(jobId) {
  state.activeJobId = jobId;
  $("#telemetry-panel").classList.remove("hidden");
  $("#btn-start-production").disabled = true;

  clearInterval(state.pollTimer);
  const pollOnce = async () => {
    try {
      const job = await api(`/api/jobs/${jobId}`);
      $("#job-title").textContent = job.message || job.title;
      $("#job-pct").textContent = `${job.percent}%`;
      $("#job-bar").style.width = `${Math.min(100, job.percent)}%`;

      const order = ["script", "assets", "render", "mastering", "shorts"];
      const curIdx = order.indexOf(job.stage);
      $$("#stage-steps .step-item").forEach((el, idx) => {
        el.classList.remove("active", "done");
        if (job.status === "completed" || (curIdx > idx && curIdx !== -1)) {
          el.classList.add("done");
        } else if (curIdx === idx) {
          el.classList.add("active");
        }
      });

      const logsEl = $("#job-logs");
      logsEl.innerHTML = (job.logs || [])
        .slice(-40)
        .map((l) => `<div class="log-line"><span class="log-time">[${l.time}]</span>${escapeHtml(l.text)}</div>`)
        .join("");
      logsEl.scrollTop = logsEl.scrollHeight;

      if (job.project_id && (!state.currentProject || state.currentProject.project_id === job.project_id)) {
        if (job.status === "completed" || Math.random() < 0.35) {
          await selectProject(job.project_id);
        }
      }

      if (job.status === "completed") {
        clearInterval(state.pollTimer);
        $("#btn-start-production").disabled = false;
        $("#job-kicker").textContent = "ÜRETİM TAMAMLANDI";
        showToast("Belgesel üretimi başarıyla tamamlandı!");
        await loadProjects(false);
        if (job.project_id) {
          await selectProject(job.project_id);
        }
      } else if (job.status === "failed") {
        clearInterval(state.pollTimer);
        $("#btn-start-production").disabled = false;
        $("#job-kicker").textContent = "ÜRETİM DURDU (HATA)";
        showToast(`Hata: ${job.error || job.message}`, 6000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  pollOnce();
  state.pollTimer = setInterval(pollOnce, 1800);
}

/* Sahne Düzenleme Modalı */
function openSceneModal(actNum, sceneIdx) {
  if (!state.currentProject) return;
  const ch = state.currentProject.payload.chapters.find((c) => c.act_number === actNum);
  if (!ch) return;
  const sc = ch.scenes.find((s) => s.scene_index === sceneIdx);
  if (!sc) return;

  state.editingScene = { actNum, sceneIdx };
  $("#modal-scene-kicker").textContent = `BÖLÜM ${actNum} // SAHNE ${sceneIdx}`;
  $("#edit-tts-text").value = sc.tts_text || "";
  $("#edit-stamp").value = sc.archival_stamp_tr || "";
  $("#edit-camera").value = sc.ffmpeg_camera_preset || "zoom_in_slow";
  $("#edit-sfx").value = sc.sfx_cue || "none";
  $("#edit-img-prompt").value = sc.image_prompt_16_9 || "";
  $("#chk-regen-audio").checked = false;
  $("#chk-regen-image").checked = false;
  $("#scene-modal").classList.remove("hidden");
}

function closeSceneModal() {
  $("#scene-modal").classList.add("hidden");
  state.editingScene = null;
}

/* Olay Dinleyicileri */
document.addEventListener("DOMContentLoaded", async () => {
  await loadSystemStatus();
  await loadProjects(true);

  // Google OAuth Popup postMessage Dinleyicisi
  window.addEventListener("message", async (ev) => {
    if (!ev.data || ev.data.type !== "DARK_ARCHIVE_GOOGLE_AUTH") return;
    if (ev.data.ok) {
      $("#apikey-drawer").classList.add("hidden");
      showToast("Google hesabınız bağlandı ve en güncel Gemini modeli otomatik tanımlandı!", 5000);
      await loadSystemStatus();
    } else if (ev.data.error) {
      showToast(`Google Giriş: ${ev.data.error}`, 5500);
    }
  });

  // Google AI Studio Tek Tıkla Aç + Otomatik Pano Yakalama
  $("#btn-aistudio-auto").addEventListener("click", () => {
    state.autoCaptureActive = true;
    $("#auto-capture-hint").classList.remove("hidden");
    const w = 980;
    const h = 720;
    const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
    const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
    window.open(
      "https://aistudio.google.com/app/apikey",
      "GoogleAIStudioKey",
      `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );
    showToast("Google AI Studio açıldı. Anahtarı kopyaladığınız an otomatik yakalanacak!", 5000);
  });

  // Pencereye geri dönüldüğünde panodaki AIza... anahtarını otomatik yakala
  window.addEventListener("focus", async () => {
    if (!state.autoCaptureActive || state.savingKeyInProgress) return;
    if (!navigator.clipboard || !navigator.clipboard.readText) return;
    try {
      const clipText = await navigator.clipboard.readText();
      const m = clipText && clipText.match(GEMINI_KEY_REGEX);
      if (m) {
        await submitAndSaveApiKey(m[0], "Panodaki Gemini API anahtarı");
      }
    } catch (_) {
      // Tarayıcı izin vermezse kullanıcı Ctrl+V yaptığında aşağıdaki paste yakalar
    }
  });

  // Sayfada herhangi bir yere veya inputa AIza... yapıştırıldığında anında otomatik kaydet
  document.addEventListener("paste", async (ev) => {
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    if (activeTag === "TEXTAREA" && document.activeElement.id !== "input-apikey") return;
    const pasted = (ev.clipboardData || window.clipboardData).getData("text");
    const m = pasted && pasted.match(GEMINI_KEY_REGEX);
    if (m) {
      $("#input-apikey").value = m[0];
      await submitAndSaveApiKey(m[0], "Yapıştırılan Gemini API anahtarı");
    }
  });

  $("#input-apikey").addEventListener("input", async (ev) => {
    const m = ev.target.value.trim().match(GEMINI_KEY_REGEX);
    if (m && ev.target.value.trim().length >= 38) {
      await submitAndSaveApiKey(m[0], "Gemini API anahtarı");
    }
  });

  // Resmi Google OAuth 2.0 Girişi
  $("#btn-google-oauth").addEventListener("click", () => {
    if (state.status && state.status.oauth_client_configured) {
      openGoogleOAuthPopup();
    } else {
      $("#oauth-setup-modal").classList.remove("hidden");
    }
  });

  $("#file-oauth-json").addEventListener("change", async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const txt = await file.text();
    $("#input-oauth-json").value = txt;
  });

  $("#btn-close-oauth-modal").addEventListener("click", () => $("#oauth-setup-modal").classList.add("hidden"));
  $("#btn-cancel-oauth-modal").addEventListener("click", () => $("#oauth-setup-modal").classList.add("hidden"));

  $("#btn-save-oauth-and-login").addEventListener("click", async () => {
    const rawJson = $("#input-oauth-json").value.trim();
    const cid = $("#input-oauth-cid").value.trim();
    const csec = $("#input-oauth-csec").value.trim();
    try {
      await api("/api/auth/oauth-client", {
        method: "POST",
        body: JSON.stringify({
          client_json_raw: rawJson || null,
          client_id: cid || null,
          client_secret: csec || null,
        }),
      });
      $("#oauth-setup-modal").classList.add("hidden");
      await loadSystemStatus();
      openGoogleOAuthPopup();
    } catch (err) {
      showToast(err.message, 5500);
    }
  });

  // Yerel Google ADC Algılama
  $("#btn-adc-detect").addEventListener("click", async () => {
    try {
      const res = await api("/api/auth/adc-connect", { method: "POST" });
      $("#apikey-drawer").classList.add("hidden");
      showToast(res.message);
      await loadSystemStatus();
    } catch (err) {
      showToast(err.message, 5000);
    }
  });

  // API Anahtarı Çekmecesi Aç/Kapat
  $("#btn-toggle-apikey").addEventListener("click", () => {
    $("#apikey-drawer").classList.toggle("hidden");
  });

  $("#btn-save-apikey").addEventListener("click", async () => {
    const val = $("#input-apikey").value.trim();
    if (!val) {
      showToast("Lütfen geçerli bir Gemini API anahtarı girin veya Google ile bağlanın.");
      return;
    }
    await submitAndSaveApiKey(val, "Gemini API anahtarı");
  });

  // BGM Önizleme
  $("#btn-preview-bgm").addEventListener("click", () => {
    const aud = $("#bgm-preview-audio");
    if (!aud.src) {
      aud.src = "/studio-assets/dark_drone.mp3";
    }
    if (aud.paused) {
      aud.volume = 0.45;
      aud.play();
      $("#btn-preview-bgm").innerHTML = "<span>⏹ Ambiyansı Durdur</span>";
    } else {
      aud.pause();
      $("#btn-preview-bgm").innerHTML = "<span>♫ Ambiyans Dinle</span>";
    }
  });

  // Konu Fikirleri
  $$(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("#input-topic").value = chip.dataset.topic;
    });
  });

  $("#input-bgm-vol").addEventListener("input", (e) => {
    $("#lbl-bgm-vol").textContent = `${e.target.value}%`;
  });

  // Sekme Geçişleri
  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => t.classList.remove("active"));
      $$(".tab-pane").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(`#${tab.dataset.tab}`).classList.add("active");
    });
  });

  $("#btn-copy-chapters").addEventListener("click", () => {
    const txt = $("#txt-yt-chapters").textContent;
    navigator.clipboard.writeText(txt);
    showToast("YouTube zaman damgaları panoya kopyalandı!");
  });

  $("#btn-selftest").addEventListener("click", async () => {
    try {
      const job = await api("/api/jobs/selftest", { method: "POST" });
      showToast("FFmpeg 3-katmanlı doğrulama testi başlatıldı...");
      startJobPolling(job.job_id);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Ana Üretim Başlatma
  $("#btn-start-production").addEventListener("click", async () => {
    const topic = $("#input-topic").value.trim();
    if (!topic) {
      showToast("Lütfen bir belgesel konusu yazın.");
      return;
    }
    const inlineKey = $("#input-apikey").value.trim();
    try {
      const job = await api("/api/jobs/start", {
        method: "POST",
        body: JSON.stringify({
          topic,
          preset_mode: $("#select-preset").value,
          mode: $("#select-mode").value,
          gemini_model: $("#select-gemini-model").value || "auto",
          narrator_voice: $("#select-voice").value,
          bgm_volume: Number($("#input-bgm-vol").value) / 100,
          prefer_nvenc: $("#chk-nvenc").checked,
          api_key: inlineKey || null,
        }),
      });
      if (inlineKey) {
        await loadSystemStatus();
        $("#apikey-drawer").classList.add("hidden");
      }
      startJobPolling(job.job_id);
    } catch (err) {
      if (err.message.includes("kimlik doğrulaması") || err.message.includes("GEMINI_API_KEY")) {
        $("#apikey-drawer").classList.remove("hidden");
        $("#input-apikey").focus();
      }
      showToast(err.message, 5000);
    }
  });

  $("#btn-render-project").addEventListener("click", async () => {
    if (!state.currentProject) return;
    try {
      const job = await api(`/api/projects/${encodeURIComponent(state.currentProject.project_id)}/render`, {
        method: "POST",
        body: JSON.stringify({
          bgm_volume: Number($("#input-bgm-vol").value) / 100,
          prefer_nvenc: $("#chk-nvenc").checked,
        }),
      });
      startJobPolling(job.job_id);
    } catch (err) {
      showToast(err.message);
    }
  });

  $("#btn-refresh-projects").addEventListener("click", () => loadProjects(false));
  $("#btn-close-modal").addEventListener("click", closeSceneModal);
  $("#btn-cancel-modal").addEventListener("click", closeSceneModal);

  $("#btn-save-scene").addEventListener("click", async () => {
    if (!state.currentProject || !state.editingScene) return;
    const btn = $("#btn-save-scene");
    btn.disabled = true;
    btn.textContent = "Güncelleniyor...";
    try {
      await api(`/api/projects/${encodeURIComponent(state.currentProject.project_id)}/scene`, {
        method: "PUT",
        body: JSON.stringify({
          act_number: state.editingScene.actNum,
          scene_index: state.editingScene.sceneIdx,
          tts_text: $("#edit-tts-text").value.trim(),
          archival_stamp_tr: $("#edit-stamp").value.trim(),
          ffmpeg_camera_preset: $("#edit-camera").value,
          sfx_cue: $("#edit-sfx").value,
          image_prompt_16_9: $("#edit-img-prompt").value.trim(),
          regenerate_audio: $("#chk-regen-audio").checked,
          regenerate_image: $("#chk-regen-image").checked,
        }),
      });
      closeSceneModal();
      showToast("Sahne güncellendi!");
      await selectProject(state.currentProject.project_id);
    } catch (err) {
      showToast(err.message, 5000);
    } finally {
      btn.disabled = false;
      btn.textContent = "Kaydet ve Güncelle";
    }
  });
});
