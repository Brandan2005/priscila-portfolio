export default async function LoginView() {
  return `
    <style>
      .auth-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        /* Fondo premium: un gradiente muy sutil y elegante */
        background: radial-gradient(circle at top right, #fdfbfb 0%, #ebedee 100%);
        /* Padding top compensa el sticky header global */
        padding: 120px 20px 60px;
      }
      .auth-card {
        background: #ffffff;
        border-radius: 32px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.06);
        width: 100%;
        max-width: 460px;
        overflow: hidden;
        position: relative;
        border: 1px solid rgba(255,255,255,0.8);
      }
      .auth-brand-badge {
        text-align: center;
        padding-top: 40px;
      }
      .auth-brand-badge span {
        font-family: var(--font-primary);
        font-size: 0.9rem;
        font-weight: 800;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: var(--color-accent);
        background: #f8fafc;
        padding: 8px 16px;
        border-radius: 20px;
      }
      .auth-header {
        text-align: center;
        padding: 20px 40px 10px;
      }
      .auth-header h1 {
        font-family: var(--font-primary);
        font-weight: 800;
        color: #1e293b;
        margin-bottom: 8px;
        font-size: 2.2rem;
        letter-spacing: -0.5px;
      }
      .auth-header p {
        color: #64748b;
        font-size: 1.05rem;
      }
      .auth-body {
        padding: 20px 40px 40px;
      }
      .form-group {
        margin-bottom: 24px;
        text-align: left;
      }
      .form-group label {
        display: block;
        margin-bottom: 8px;
        font-size: 0.85rem;
        font-weight: 600;
        color: #475569;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .form-control-auth {
        width: 100%;
        padding: 16px 20px;
        border-radius: 16px;
        border: 2px solid transparent;
        background: #f1f5f9;
        font-size: 1.05rem;
        transition: all 0.3s ease;
        font-family: var(--font-primary);
        box-sizing: border-box;
        color: #1e293b;
      }
      .form-control-auth::placeholder {
        color: #94a3b8;
      }
      .form-control-auth:focus {
        outline: none;
        border-color: var(--color-accent);
        background: #ffffff;
        box-shadow: 0 10px 25px rgba(0,0,0,0.05);
      }
      .btn-auth {
        width: 100%;
        padding: 16px;
        border-radius: 16px;
        font-weight: 700;
        font-size: 1.1rem;
        border: none;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
      }
      .btn-auth-primary {
        background: #1e293b; /* Dark luxury button */
        color: white;
        margin-top: 10px;
      }
      .btn-auth-primary:hover {
        background: #0f172a;
        transform: translateY(-2px);
        box-shadow: 0 15px 30px rgba(15, 23, 42, 0.2);
      }
      .btn-auth-google {
        background: white;
        color: #334155;
        border: 2px solid #e2e8f0;
      }
      .btn-auth-google:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
        transform: translateY(-2px);
        box-shadow: 0 10px 20px rgba(0,0,0,0.04);
      }
      .auth-divider {
        display: flex;
        align-items: center;
        text-align: center;
        margin: 30px 0;
        color: #94a3b8;
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        font-weight: 600;
      }
      .auth-divider::before, .auth-divider::after {
        content: '';
        flex: 1;
        border-bottom: 1px solid #e2e8f0;
      }
      .auth-divider:not(:empty)::before { margin-right: 1em; }
      .auth-divider:not(:empty)::after { margin-left: 1em; }
      
      .auth-footer-links {
        text-align: center;
        margin-top: 30px;
        font-size: 0.95rem;
        color: #64748b;
      }
      .auth-link {
        color: #1e293b;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
        transition: color 0.2s;
        border-bottom: 2px solid transparent;
      }
      .auth-link:hover {
        color: var(--color-accent);
        border-bottom-color: var(--color-accent);
      }
      .form-view { display: none; animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      .form-view.active { display: block; }
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .error-msg, .success-msg {
        font-size: 0.9rem; margin-top: -10px; margin-bottom: 20px;
        display: none; text-align: center; padding: 12px; border-radius: 12px; font-weight: 500;
      }
      .error-msg { color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; }
      .success-msg { color: #15803d; background: #f0fdf4; border: 1px solid #bbf7d0; }
      
      @media (max-width: 600px) {
        .auth-page { padding-top: 100px; padding-bottom: 40px; }
        .auth-card { border-radius: 24px; }
        .auth-header, .auth-body { padding-left: 20px; padding-right: 20px; }
      }

      /* --- Recuperar contraseña --- */
      .btn-auth-secondary { background: #f1f5f9; color: #334155; margin-top: 14px; }
      .btn-auth-secondary:hover:not(:disabled) { background: #e2e8f0; }
      .btn-auth:disabled { opacity: .55; cursor: not-allowed; transform: none !important; box-shadow: none !important; }
      .btn-auth:focus-visible, .auth-link:focus-visible { outline: 3px solid #c7d2fe; outline-offset: 3px; }
      .auth-hint { display: flex; gap: 10px; align-items: flex-start; margin-top: 22px; padding: 14px 16px; background: #fdfaf7; border: 1px solid #f0e2d3; border-radius: 14px; color: #6b5b4b; font-size: 0.9rem; line-height: 1.5; text-align: left; }
      .auth-hint i { font-size: 20px; color: #b08968; flex-shrink: 0; margin-top: 1px; }
      .auth-state { text-align: center; padding: 8px 0 4px; }
      .auth-state h2 { font-family: var(--font-primary); font-size: 1.5rem; font-weight: 800; color: #1e293b; margin: 14px 0 8px; }
      .auth-state p { color: #64748b; font-size: 1rem; line-height: 1.55; margin: 0 0 6px; }
      .auth-state-icon { width: 72px; height: 72px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; }
      .auth-state-icon i { font-size: 36px; }
      .auth-state-icon.ok { background: #f0fdf4; color: #16a34a; }
      .auth-state-icon.bad { background: #fef2f2; color: #dc2626; }
      .auth-tips { text-align: left; margin: 16px auto 0; padding: 14px 16px 14px 34px; background: #f8fafc; border-radius: 14px; color: #475569; font-size: 0.92rem; line-height: 1.6; max-width: 340px; }
      .auth-spinner { width: 38px; height: 38px; border-radius: 50%; border: 4px solid #e2e8f0; border-top-color: #1e293b; margin: 16px auto; animation: authSpin .8s linear infinite; }
      @keyframes authSpin { to { transform: rotate(360deg); } }
      .pw-wrap { position: relative; }
      .pw-wrap .form-control-auth { padding-right: 52px; }
      .pw-wrap button { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); border: none; background: transparent; width: 40px; height: 40px; border-radius: 50%; cursor: pointer; color: #94a3b8; display: flex; align-items: center; justify-content: center; }
      .pw-wrap button:hover { color: #475569; background: #f1f5f9; }
      .pw-wrap button:focus-visible { outline: 3px solid #c7d2fe; }
      .pw-rules { list-style: none; margin: -4px 0 6px; padding: 0; display: grid; gap: 6px; text-align: left; }
      .pw-rules li { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; color: #94a3b8; font-weight: 600; transition: color .2s; }
      .pw-rules li i { font-size: 18px; }
      .pw-rules li.ok { color: #16a34a; }
      .reset-account { display: flex; align-items: center; gap: 10px; background: #f8fafc; border-radius: 14px; padding: 12px 16px; margin-bottom: 22px; color: #334155; font-weight: 600; font-size: 0.95rem; overflow-wrap: anywhere; }
      .reset-account i { color: #64748b; }
      @media (prefers-reduced-motion: reduce) { .auth-spinner { animation-duration: 2s; } .form-view { animation: none; } }
    </style>

    <div class="auth-page">
      <div class="auth-card">
        
        <div id="view-login" class="form-view active">
          <div class="auth-brand-badge"><span>Studio By Lo</span></div>
          <div class="auth-header">
            <h1>Bienvenido</h1>
            <p>Nos alegra verte de nuevo</p>
          </div>
          <div class="auth-body">
            <button id="btn-google-login" class="btn-auth btn-auth-google btn-google-action">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style="width: 22px; height: 22px;">
              Ingresar con Google
            </button>
            
            <div class="auth-divider">o con email</div>
            
            <div id="login-error" class="error-msg"></div>

            <div class="form-group">
              <label>Correo Electrónico</label>
              <input type="email" id="login-email" class="form-control-auth" placeholder="tu@email.com" />
            </div>
            <div class="form-group" style="position: relative;">
              <label>Contraseña</label>
              <input type="password" id="login-password" class="form-control-auth" placeholder="••••••••" />
              <i id="toggle-password" class="material-icons" style="position: absolute; right: 16px; top: 40px; cursor: pointer; color: #94a3b8; font-size: 22px;">visibility_off</i>
              <div style="text-align: right; margin-top: 12px;">
                <a class="auth-link" id="link-forgot" style="font-size: 0.9rem; font-weight: 600; color: #64748b; cursor:pointer;" tabindex="0" role="button" onclick="window.switchAuthView('forgot')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.switchAuthView('forgot')}">¿Olvidaste tu contraseña?</a>
              </div>
            </div>
            
            <button id="btn-email-login" class="btn-auth btn-auth-primary">
              Iniciar Sesión
            </button>
            
            <div class="auth-footer-links">
              ¿Primera vez aquí? <a class="auth-link" onclick="window.switchAuthView('register')">Crear cuenta</a>
            </div>
          </div>
        </div>

        <div id="view-register" class="form-view">
          <div class="auth-brand-badge"><span>Registro</span></div>
          <div class="auth-header">
            <h1>Tu Perfil</h1>
            <p>Únete a la experiencia Studio By Lo</p>
          </div>
          <div class="auth-body">
            <button id="btn-google-register" class="btn-auth btn-auth-google btn-google-action mb-4">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style="width: 22px; height: 22px;">
              Registrarte con Google
            </button>
            
            <div class="auth-divider">o usa tu email</div>

            <div id="register-error" class="error-msg"></div>

            <div style="display: flex; gap: 15px;">
              <div class="form-group" style="flex: 1;">
                <label>Nombre</label>
                <input type="text" id="reg-name" class="form-control-auth" placeholder="Juan" />
              </div>
              <div class="form-group" style="flex: 1;">
                <label>Apellido</label>
                <input type="text" id="reg-lastname" class="form-control-auth" placeholder="Pérez" />
              </div>
            </div>
            <div class="form-group">
              <label>Teléfono (WhatsApp)</label>
              <input type="tel" id="reg-phone" class="form-control-auth" placeholder="Ej: 11 2553 5016" required />
            </div>
            <div class="form-group">
              <label>Fecha de Nacimiento</label>
              <input type="date" id="reg-birthdate" class="form-control-auth" required />
            </div>
            <div class="form-group">
              <label>Correo electrónico</label>
              <input type="email" id="reg-email" class="form-control-auth" placeholder="tu@email.com" />
            </div>
            <div class="form-group" style="position: relative;">
              <label>Contraseña</label>
              <input type="password" id="reg-password" class="form-control-auth" placeholder="Mínimo 6 caracteres" />
              <i id="toggle-reg-password" class="material-icons" style="position: absolute; right: 16px; top: 40px; cursor: pointer; color: #94a3b8; font-size: 22px;">visibility_off</i>
            </div>
            <div class="form-group" style="position: relative;">
              <label>Repetir Contraseña</label>
              <input type="password" id="reg-confirm-password" class="form-control-auth" placeholder="Repite tu contraseña" />
              <i id="toggle-reg-confirm-password" class="material-icons" style="position: absolute; right: 16px; top: 40px; cursor: pointer; color: #94a3b8; font-size: 22px;">visibility_off</i>
            </div>
            
            <button id="btn-email-register" class="btn-auth btn-auth-primary">
              Crear Cuenta
            </button>
            
            <div class="auth-footer-links">
              ¿Ya tienes cuenta? <a class="auth-link" onclick="window.switchAuthView('login')">Inicia sesión</a>
            </div>
          </div>
        </div>

        <div id="view-forgot" class="form-view">
          <div class="auth-brand-badge"><span>Recuperar acceso</span></div>
          <div class="auth-header">
            <h1>¿Olvidaste tu contraseña?</h1>
            <p>Ingresá tu mail y te mandamos un link para crear una nueva.</p>
          </div>
          <div class="auth-body">
            <div id="forgot-error" class="error-msg" role="alert"></div>

            <div id="forgot-form">
              <div class="form-group">
                <label for="forgot-email">Correo electrónico</label>
                <input type="email" id="forgot-email" class="form-control-auth" placeholder="tu@email.com" autocomplete="email" />
              </div>
              <button id="btn-reset-password" class="btn-auth btn-auth-primary">Enviarme el link</button>
              <div class="auth-hint">
                <i class="material-icons">info</i>
                <span>Si te registraste con el botón <b>Google</b>, tu cuenta no tiene una contraseña de Studio By Lo: ingresá con ese mismo botón.</span>
              </div>
            </div>

            <div id="forgot-sent" class="auth-state" style="display:none;" aria-live="polite">
              <div class="auth-state-icon ok"><i class="material-icons">mark_email_read</i></div>
              <h2>Revisá tu mail</h2>
              <p>Si <b id="forgot-sent-email"></b> tiene una cuenta, te enviamos las instrucciones. Puede tardar unos minutos.</p>
              <ul class="auth-tips">
                <li>Mirá también en <b>Spam</b> o <b>Promociones</b>.</li>
                <li>El link vence en <b>1 hora</b>.</li>
                <li>Si el mail es de Google, te vamos a avisar cómo ingresar.</li>
              </ul>
              <button id="btn-resend" class="btn-auth btn-auth-secondary" disabled>Reenviar en 60 s</button>
            </div>

            <div class="auth-footer-links">
              <i class="material-icons" style="font-size: 1.2rem; vertical-align: middle; margin-right: 5px;">arrow_back</i>
              <a class="auth-link" tabindex="0" role="button" onclick="window.switchAuthView('login')" onkeydown="if(event.key==='Enter'){window.switchAuthView('login')}">Volver al inicio de sesión</a>
            </div>
          </div>
        </div>

        <div id="view-reset" class="form-view">
          <div class="auth-brand-badge"><span>Nueva contraseña</span></div>
          <div class="auth-header">
            <h1>Creá tu nueva contraseña</h1>
            <p id="reset-sub">Estamos verificando tu link…</p>
          </div>
          <div class="auth-body">
            <div id="reset-error" class="error-msg" role="alert"></div>

            <div id="reset-loading" class="auth-state"><div class="auth-spinner" role="status" aria-label="Verificando"></div></div>

            <div id="reset-form" style="display:none;">
              <div class="reset-account"><i class="material-icons">account_circle</i><span id="reset-email-label"></span></div>
              <div class="form-group">
                <label for="reset-pass">Nueva contraseña</label>
                <div class="pw-wrap">
                  <input type="password" id="reset-pass" class="form-control-auth" placeholder="Al menos 8 caracteres" autocomplete="new-password" />
                  <button type="button" data-toggle="reset-pass" aria-label="Mostrar contraseña"><i class="material-icons">visibility_off</i></button>
                </div>
              </div>
              <div class="form-group">
                <label for="reset-pass2">Repetí la contraseña</label>
                <div class="pw-wrap">
                  <input type="password" id="reset-pass2" class="form-control-auth" placeholder="Escribila otra vez" autocomplete="new-password" />
                  <button type="button" data-toggle="reset-pass2" aria-label="Mostrar contraseña"><i class="material-icons">visibility_off</i></button>
                </div>
              </div>
              <ul class="pw-rules" aria-live="polite">
                <li id="rule-len"><i class="material-icons">radio_button_unchecked</i> Al menos 8 caracteres</li>
                <li id="rule-match"><i class="material-icons">radio_button_unchecked</i> Las dos contraseñas coinciden</li>
              </ul>
              <button id="btn-confirm-reset" class="btn-auth btn-auth-primary" disabled>Guardar nueva contraseña</button>
            </div>

            <div id="reset-invalid" class="auth-state" style="display:none;">
              <div class="auth-state-icon bad"><i class="material-icons">link_off</i></div>
              <h2>Este link ya no sirve</h2>
              <p id="reset-invalid-text">El link venció o ya se usó.</p>
              <button id="btn-new-link" class="btn-auth btn-auth-primary" style="margin-top:22px;">Pedir un link nuevo</button>
            </div>
          </div>
        </div>

        <div id="view-reset-done" class="form-view">
          <div class="auth-brand-badge"><span>Listo</span></div>
          <div class="auth-body" style="padding-top: 30px;">
            <div class="auth-state" aria-live="polite">
              <div class="auth-state-icon ok"><i class="material-icons">check_circle</i></div>
              <h2>¡Contraseña actualizada!</h2>
              <p>Ya podés iniciar sesión con tu nueva contraseña.</p>
              <button id="btn-reset-done" class="btn-auth btn-auth-primary" style="margin-top:24px;">Ir a iniciar sesión</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}
