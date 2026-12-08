document.addEventListener("DOMContentLoaded", async () => {

    // ELEMENTOS DEL FORMULARIO
    const formulario = document.getElementById("formulario-acceso");
    const campoNombre = document.getElementById("campo-nombre");
    const nombre = document.getElementById("nombre");
    const correo = document.getElementById("correo");
    const contrasena = document.getElementById("contrasena");

    const botonAcceso = document.getElementById("boton-acceso");
    const botonCambiar = document.getElementById("cambiar-modo");

    const titulo = document.getElementById("titulo-acceso");
    const descripcion = document.getElementById("descripcion-acceso");
    const mensaje = document.getElementById("mensaje");
    const textoCambiar = document.getElementById("texto-cambiar");

    let modo = "login";

    // MOSTRAR MENSAJES
    function mostrarMensaje(texto, error = false) {
        if (!mensaje) return;
        mensaje.textContent = texto;
        mensaje.style.color = error ? "#ff7777" : "#d6b45c";
    }

    // CAMBIAR ENTRE REGISTRO E INICIO DE SESIÓN
    botonCambiar.addEventListener("click", () => {
        mostrarMensaje("");

        if (modo === "login") {
            modo = "registro";

            titulo.textContent = "Crear cuenta";
            descripcion.textContent =
                "Regístrate para participar en los Premios FxDC 2026.";

            if (campoNombre) campoNombre.hidden = false;
            if (nombre) nombre.required = true;
            contrasena.autocomplete = "new-password";

            botonAcceso.textContent = "CREAR CUENTA";
            if (textoCambiar) textoCambiar.textContent = "¿Ya tienes cuenta?";
            botonCambiar.textContent = "Inicia sesión aquí";
        } else {
            modo = "login";

            titulo.textContent = "Bienvenido";
            descripcion.textContent =
                "Inicia sesión para participar en las votaciones.";

            if (campoNombre) campoNombre.hidden = true;
            if (nombre) nombre.required = false;
            contrasena.autocomplete = "current-password";

            botonAcceso.textContent = "INICIAR SESIÓN";
            if (textoCambiar) textoCambiar.textContent = "¿No tienes cuenta?";
            botonCambiar.textContent = "Regístrate aquí";
        }
    });

    // COMPROBAR QUE SUPABASE ESTÉ DISPONIBLE
    if (typeof supabaseClient === "undefined") {
        mostrarMensaje("No se pudo conectar con Supabase. Revisa supabase.js.", true);
        return;
    }

    // COMPROBAR SI YA EXISTE UNA SESIÓN
    try {
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session) {
            window.location.replace("votaciones.html");
            return;
        }
    } catch (error) {
        console.error("Error al comprobar sesión:", error);
        mostrarMensaje("No se pudo comprobar tu sesión.", true);
    }

    // REGISTRO E INICIO DE SESIÓN
    formulario.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = correo.value.trim();
        const password = contrasena.value;

        mostrarMensaje("");

        if (modo === "registro" && nombre && !nombre.value.trim()) {
            mostrarMensaje("Escribe tu nombre completo.", true);
            return;
        }

        if (password.length < 6) {
            mostrarMensaje(
                "La contraseña debe tener al menos 6 caracteres.",
                true
            );
            return;
        }

        botonAcceso.disabled = true;
        botonAcceso.textContent = "PROCESANDO...";

        try {
            if (modo === "registro") {
                // CREAR CUENTA
                const { data, error } = await supabaseClient.auth.signUp({
                    email: email,
                    password: password,
                    options: {
                        data: {
                            nombre: nombre ? nombre.value.trim() : ""
                        },
                        emailRedirectTo: new URL("votaciones.html", window.location.href).href
                    }
                });

                if (error) throw error;

                if (data.session) {
                    mostrarMensaje("¡Cuenta creada correctamente!");
                    window.location.replace("votaciones.html");
                    return;
                }

                mostrarMensaje(
                    "¡Registro realizado! Revisa tu correo electrónico y confirma tu cuenta para poder iniciar sesión."
                );

                formulario.reset();
            } else {
                // INICIAR SESIÓN
                const { data, error } = await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

                if (error) throw error;

                if (data.session) {
                    mostrarMensaje("¡Bienvenido a Premios FxDC!");
                    window.location.replace("votaciones.html");
                    return;
                }
            }
        } catch (error) {
            console.error("Error de acceso:", error);

            let mensajeError = error.message || "Ocurrió un error inesperado.";

            if (mensajeError.includes("Invalid login credentials")) {
                mensajeError = "Correo o contraseña incorrectos.";
            } else if (mensajeError.includes("Email not confirmed")) {
                mensajeError = "Primero debes confirmar tu correo electrónico.";
            } else if (mensajeError.includes("User already registered")) {
                mensajeError = "Este correo ya tiene una cuenta registrada.";
            }

            mostrarMensaje(mensajeError, true);
        } finally {
            botonAcceso.disabled = false;
            botonAcceso.textContent =
                modo === "registro"
                    ? "CREAR CUENTA"
                    : "INICIAR SESIÓN";
        }
    });
});