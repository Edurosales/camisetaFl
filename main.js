/* ── flShirt · main.js ── */
(function () {
  'use strict';

  /* ── Elementos del DOM ── */
  var viewer      = document.getElementById('shirt-viewer');
  var placeholder = document.getElementById('model-placeholder');
  var btnAR       = document.getElementById('btn-ar-main');
  var btnReset    = document.getElementById('btn-reset');
  var toast       = document.getElementById('toast');

  /* ── Toast ── */
  var toastTimer = null;

  function showToast(msg, duration) {
    duration = duration || 2800;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, duration);
  }

  /* ── Mostrar / ocultar ── */
  function showViewer() {
    if (viewer)      viewer.style.display      = '';
    if (placeholder) placeholder.style.display = 'none';
    if (btnAR)  { btnAR.disabled = false; btnAR.style.opacity = ''; btnAR.style.cursor = ''; }
  }

  function showPlaceholder() {
    if (viewer)      viewer.style.display      = 'none';
    if (placeholder) placeholder.style.display = 'flex';
    if (btnAR)  { btnAR.disabled = true; btnAR.style.opacity = '0.45'; btnAR.style.cursor = 'not-allowed'; }
  }

  /* ── Botón Reset ── */
  if (btnReset) {
    btnReset.addEventListener('click', function () {
      if (viewer && viewer.style.display !== 'none' && viewer.cameraOrbit !== undefined) {
        viewer.cameraOrbit  = '0deg 80deg auto';
        viewer.fieldOfView  = '45deg';
        viewer.cameraTarget = 'auto auto auto';
        showToast('↺ Vista reseteada');
      } else {
        showToast('No hay modelo 3D activo.');
      }
    });
  }

  /* ── Botón AR ── */
  function setupARButton() {
    if (!btnAR || !viewer) return;
    btnAR.addEventListener('click', function () {
      if (viewer.canActivateAR) {
        showToast('✦ Abriendo Realidad Aumentada…');
        viewer.activateAR();
      } else {
        showToast('⚠️ AR no disponible. Usa Android (Chrome) o iOS (Safari).', 3500);
      }
    });
  }

  /* ── Inicialización del viewer ── */
  function initViewer() {
    if (!viewer) {
      showPlaceholder();
      return;
    }

    /* Si el modelo ya cargó antes de que corriéramos (unlikely pero posible) */
    if (viewer.loaded) {
      showViewer();
      setupARButton();
      return;
    }

    /* Timeout de seguridad: si en 20 s no carga, mostramos el placeholder */
    var loadTimeout = setTimeout(function () {
      if (!viewer.loaded) {
        console.warn('⏱ Timeout: el modelo GLB tardó demasiado o no existe.');
        showPlaceholder();
      }
    }, 20000);

    viewer.addEventListener('load', function () {
      clearTimeout(loadTimeout);
      console.log('✅ Modelo 3D cargado correctamente');
      showViewer();
      setupARButton();
    });

    viewer.addEventListener('error', function (e) {
      clearTimeout(loadTimeout);
      console.warn('⚠️ Error al cargar modelo:', e.detail || e);
      showPlaceholder();
      showToast('⚠️ No se encontró el modelo GLB.', 3000);
    });

    /* Feedback sesión AR */
    viewer.addEventListener('ar-status', function (e) {
      var status = e.detail && e.detail.status;
      if (status === 'session-started') {
        showToast('🎉 ¡Modo AR activo!', 2500);
      } else if (status === 'failed') {
        showToast('⚠️ No se pudo iniciar AR. Verifica permisos de cámara.', 3500);
      }
    });
  }

  /* ── Esperar a que <model-viewer> esté definido como custom element ── */
  if (typeof customElements !== 'undefined' && customElements.whenDefined) {
    customElements.whenDefined('model-viewer').then(initViewer);
  } else {
    /* Fallback para navegadores sin customElements */
    window.addEventListener('load', initViewer);
  }

})();
