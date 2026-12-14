# Aguja & Surco® — Plataforma Integral (Tienda Online + Inventario + POS + Discogs)

Proyecto de disquería ficticia **Aguja & Surco®** (Av. Los Cerezos 1420, Local 4, Providencia, Santiago — datos ficticios de prueba) cumpliendo con los requerimientos de **DSY1104 (Desarrollo Fullstack II)**.

## Estructura del Proyecto
- `backend/`: API REST en **Spring Boot 3.3**, **Spring Security + JWT**, **JPA/Hibernate** (H2 local por defecto o perfil `mysql`), **Swagger/OpenAPI**, motor único de promociones/Tripacks, integración con **Discogs API** y **Mercado Pago**.
- `frontend/`: Aplicación **React 18 + Bootstrap 5** con tienda pública, Panel Administrativo, Punto de Venta (POS) y **10 pruebas unitarias en Jasmine + Karma**.

## Ejecución Rápida

### Opción A: Con Docker Compose (MySQL + Backend + Frontend)
```bash
docker compose up --build
```
- **Web:** `http://localhost:5173`
- **API & Swagger:** `http://localhost:8080/swagger-ui.html` (o `http://localhost:5173/swagger-ui/index.html`)

### Opción B: Manual (sin Docker)
#### 1. Backend (Spring Boot)
Requiere **Java 17+** y **Maven 3.9+**.
```bash
cd backend
# Desarrollo local con H2 persistente:
mvn spring-boot:run

# Con MySQL:
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Variables de entorno opcionales para integraciones reales:**
  - `DISCOGS_TOKEN`: Personal Access Token de Discogs para búsqueda por código de barras EAN/UPC.
  - `MP_ACCESS_TOKEN` y `MP_PUBLIC_KEY`: Credenciales de Mercado Pago (Sandbox `TEST-` o Producción `APP_USR-`).

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- **App web:** `http://localhost:5173`
- **Pruebas unitarias (Jasmine + Karma):**
```bash
cd frontend
npm test
```

## Usuarios Iniciales (`DataInitializer`)
| Rol | Correo | Contraseña | Acceso |
| :--- | :--- | :--- | :--- |
| `ADMIN` | `admin@agujaysurco.cl` | `Admin2026!` | Tienda + Dashboard + Inventario/Discogs + POS + Promociones + Órdenes + Usuarios |
| `AYUDANTE` | `ayudante@agujaysurco.cl` | `Ayudante2026!` | Tienda + POS + Consulta de Productos y Órdenes |
| `CLIENTE` | `cliente@agujaysurco.cl` | `Cliente2026!` | Tienda pública + Mis Pedidos + Autocompletado en Checkout |
