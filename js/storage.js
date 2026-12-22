/**
 * Módulo de almacenamiento seguro en localStorage.
 * Si no es posible guardar los datos, pregunta al usuario qué desea hacer.
 */
const StorageManager = {
    guardar(clave, valor) {
        try {
            localStorage.setItem(clave, valor);
            return true;
        } catch (error) {
            const continuar = window.confirm(
                `No se pudo guardar "${clave}" en el almacenamiento local del navegador.\n¿Deseas continuar usando el sitio sin guardar tus preferencias?`
            );
            return continuar;
        }
    },

    obtener(clave) {
        try {
            return localStorage.getItem(clave);
        } catch (error) {
            return null;
        }
    }
};
