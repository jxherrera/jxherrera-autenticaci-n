# Respuestas: Migración a Cookies

## Conceptuales

### 1. Cookies HTTP-only vs LocalStorage
Básicamente la diferencia es la seguridad. El `localStorage` es accesible por cualquier código JS de la página, o sea que si te meten un script malicioso (XSS) te pueden robar el token re fácil. En cambio, las Cookies `httpOnly` las maneja el navegador y JS no las puede leer ni modificar, asi que te proteges mucho mejor.

### 2. Importancia de SameSite y CSRF
Poner `sameSite: 'strict'` es clave porque asegura que la cookie solo se envie si la petición sale de mi propio sitio. Esto evita ataques CSRF, que es cuando un sitio trucho intenta engañar al navegador para hacer peticiones a mi API aprovechando que tengo la sesión abierta.

### 3. Cuándo NO usar cookies
No conviene usarlas si tu API la van a consumir apps nativas de celus (iOS/Android) o si es comunicación entre servidores (server-to-server). Las cookies están pensadas para navegadores web y fuera de ese entorno es un dolor de cabeza implementarlas bien.

## Técnicas

### 4. Olvidar `credentials: 'include'`
Si se me olvida poner esto en el `fetch` del front, el navegador no manda la cookie por privacidad. Entonces el servidor recibe la petición sin nada, piensa que no estoy logueado y me va a tirar un error 401.

### 5. CORS y credentials en el Backend
Por seguridad los navegadores bloquean cookies entre dominios distintos (tipo del puerto 5173 al 3000). Al poner `credentials: true` en el backend, le decimos explicitamente al navegador que aceptamos recibir cookies desde ese origen específico.

### 6. Arquitectura de dominios
Las cookies son super estrictas con los dominios. Si el front está en `miweb.com` y el back en `api.otraweb.com` te las van a bloquear casi siempre. Lo ideal es que compartan el dominio raiz (ej: `app.miweb.com` y `api.miweb.com`) para que todo funcione bien.

## Casos Prácticos

### 7. Implementar "Recordarme"
Para esto le cambiaría el `maxAge` a la cookie. En vez de 24 horas le pongo 30 días (`30 * 24 * 60 * 60 * 1000`). Igual hay que tener algo en la base de datos para poder cerrar esa sesión desde el servidor si al usuario le roban la cuenta o algo asi.

### 8. Expiración del Token
Para mejorar la UX usaría un interceptor en el front. Si me llega un 401 (token vencido), el codigo debería redirigir solo al login, pero guardando la URL donde estaba intentando entrar para devolverlo ahí nomas se loguee de nuevo.

## Debugging

### 9. Error "Cannot set headers..."
Este error pasa cuando intentamos setear la cookie (`res.cookie`) despues de que ya mandamos la respuesta (`res.json`). El orden siempre tiene que ser: primero configuro la cookie y al final envío la respuesta.

### 10. Cookies no se guardan
Casi siempre es por esto:
1. Estoy en localhost pero la cookie tiene `secure: true` (que es solo para HTTPS).
2. El backend no tiene bien puesto el origen exacto en el CORS.
3. Al front le falta el `credentials: 'include'`.

## Arquitectura

### 11. Comparación

| Característica | LocalStorage | Cookies (HttpOnly) |
| :--- | :--- | :--- |
| **Seguridad XSS** | Vulnerable (JS lo lee) | Seguro (JS no lo lee) |
| **Tamaño** | Grande (5MB aprox) | Chiquito (4KB) |
| **Envío** | Manual (hay que meter el Header) | Automático por el navegador |
| **Complejidad** | Baja | Media (tema de CORS y dominios) |
| **Uso Ideal** | Datos X no sensibles | Autenticación y Sesiones |

### 12. Estrategia de Migración
Para no afectar a los usuarios que ya están dentro, primero actualizo el back para que acepte LOS DOS: que busque el token en la cookie Y en el header `Authorization`. Despues actualizo el front para usar cookies. Así, los de la versión vieja siguen entrando por header y los nuevos por cookie. Al final cuando ya todos migraron borro el soporte de headers.