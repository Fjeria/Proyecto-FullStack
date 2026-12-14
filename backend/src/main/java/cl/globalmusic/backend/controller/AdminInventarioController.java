package cl.globalmusic.backend.controller;

import cl.globalmusic.backend.dto.AuthDtos.UserSummary;
import cl.globalmusic.backend.dto.DiscogsDtos.DiscogsSearchResponse;
import cl.globalmusic.backend.dto.InventarioDtos.*;
import cl.globalmusic.backend.entity.*;
import cl.globalmusic.backend.entity.enums.EstadoPedido;
import cl.globalmusic.backend.entity.enums.RoleName;
import cl.globalmusic.backend.repository.*;
import cl.globalmusic.backend.service.DiscogsService;
import cl.globalmusic.backend.service.InventarioService;
import cl.globalmusic.backend.service.VentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Administración e Inventario", description = "Dashboard, CRUD inventario, movimientos, Discogs API, promociones, pedidos y usuarios")
public class AdminInventarioController {

    private final InventarioService inventarioService;
    private final VentaService ventaService;
    private final DiscogsService discogsService;
    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final MovimientoInventarioRepository movimientoRepository;
    private final PromocionRepository promocionRepository;
    private final BoletaRepository boletaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInventarioController(
            InventarioService inventarioService,
            VentaService ventaService,
            DiscogsService discogsService,
            ProductoRepository productoRepository,
            CategoriaRepository categoriaRepository,
            MovimientoInventarioRepository movimientoRepository,
            PromocionRepository promocionRepository,
            BoletaRepository boletaRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {
        this.inventarioService = inventarioService;
        this.ventaService = ventaService;
        this.discogsService = discogsService;
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
        this.movimientoRepository = movimientoRepository;
        this.promocionRepository = promocionRepository;
        this.boletaRepository = boletaRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/admin/dashboard")
    @Operation(summary = "Resumen del panel administrativo (ventas del día, pendientes, críticos, movimientos)")
    public DashboardResumen dashboard() {
        return inventarioService.obtenerResumenDashboard();
    }

    // --- PRODUCTOS (GET accesible para ADMIN y AYUDANTE; escritura solo ADMIN) ---
    @GetMapping("/admin/productos")
    @Operation(summary = "Listar todos los productos (incluye inactivos y stock)")
    public List<Producto> listarTodosProductos() {
        return productoRepository.findAll();
    }

    @GetMapping("/admin/productos/criticos")
    @Operation(summary = "Listar productos con bajo stock o agotados")
    public List<Producto> listarProductosCriticos() {
        return productoRepository.findProductosCriticos();
    }

    @GetMapping("/admin/productos/{id}")
    @Operation(summary = "Obtener detalle de producto en admin")
    public Producto obtenerProducto(@PathVariable Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado"));
    }

    @PostMapping("/admin/productos")
    @Operation(summary = "Registrar nuevo producto en inventario")
    public ResponseEntity<Producto> crearProducto(@Valid @RequestBody ProductoRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventarioService.crearProducto(req, auth.getName()));
    }

    @PutMapping("/admin/productos/{id}")
    @Operation(summary = "Editar producto existente")
    public Producto actualizarProducto(@PathVariable Long id, @Valid @RequestBody ProductoRequest req, Authentication auth) {
        return inventarioService.actualizarProducto(id, req, auth.getName());
    }

    @DeleteMapping("/admin/productos/{id}")
    @Operation(summary = "Desactivar producto")
    public ResponseEntity<Void> desactivarProducto(@PathVariable Long id) {
        inventarioService.desactivarProducto(id);
        return ResponseEntity.noContent().build();
    }

    // --- MOVIMIENTOS ---
    @GetMapping("/admin/movimientos")
    @Operation(summary = "Consultar historial de movimientos de inventario")
    public List<MovimientoInventario> listarMovimientos(@RequestParam(required = false) Long productoId) {
        if (productoId != null) {
            return movimientoRepository.findByProductoIdOrderByFechaDesc(productoId);
        }
        return movimientoRepository.findTop50ByOrderByFechaDesc();
    }

    @PostMapping("/admin/movimientos")
    @Operation(summary = "Registrar ingreso, pérdida, ajuste o devolución")
    public ResponseEntity<MovimientoInventario> registrarMovimiento(@Valid @RequestBody MovimientoRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inventarioService.registrarMovimiento(req, auth.getName()));
    }

    // --- DISCOGS ---
    @GetMapping("/discogs/barcode/{ean}")
    @Operation(summary = "Buscar ediciones en Discogs por código de barras EAN/UPC")
    public DiscogsSearchResponse buscarDiscogsPorBarcode(@PathVariable String ean) {
        return discogsService.buscarPorCodigoBarras(ean);
    }

    @GetMapping("/discogs/search")
    @Operation(summary = "Buscar ediciones en Discogs por texto (artista, álbum o catálogo)")
    public DiscogsSearchResponse buscarDiscogsPorTexto(@RequestParam String q) {
        return discogsService.buscarPorTexto(q);
    }

    @GetMapping("/discogs/release/{releaseId}")
    @Operation(summary = "Obtener detalle, portada HD y tracklist completo de una edición en Discogs")
    public Map<String, Object> obtenerDetalleReleaseDiscogs(@PathVariable Long releaseId) {
        return discogsService.obtenerDetalleRelease(releaseId);
    }

    // --- CATEGORÍAS ---
    @GetMapping("/admin/categorias")
    @Operation(summary = "Listar todas las categorías")
    public List<Categoria> listarCategoriasAdmin() {
        return categoriaRepository.findAll();
    }

    @PostMapping("/admin/categorias")
    @Operation(summary = "Crear categoría")
    public ResponseEntity<Categoria> crearCategoria(@RequestBody Categoria cat) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriaRepository.save(cat));
    }

    @PutMapping("/admin/categorias/{id}")
    @Operation(summary = "Actualizar categoría")
    public Categoria actualizarCategoria(@PathVariable Long id, @RequestBody Categoria req) {
        Categoria c = categoriaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Categoría no encontrada"));
        c.setNombre(req.getNombre());
        c.setSlug(req.getSlug());
        c.setDescripcion(req.getDescripcion());
        c.setActiva(req.isActiva());
        return categoriaRepository.save(c);
    }

    @DeleteMapping("/admin/categorias/{id}")
    @Operation(summary = "Desactivar categoría")
    public ResponseEntity<Void> eliminarCategoria(@PathVariable Long id) {
        Categoria c = categoriaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Categoría no encontrada"));
        c.setActiva(false);
        categoriaRepository.save(c);
        return ResponseEntity.noContent().build();
    }

    // --- PROMOCIONES ---
    @GetMapping("/admin/promociones")
    @Operation(summary = "Listar todas las promociones y Tripacks")
    public List<Promocion> listarPromociones() {
        return promocionRepository.findAll();
    }

    @PostMapping("/admin/promociones")
    @Operation(summary = "Crear promoción o Tripack")
    public ResponseEntity<Promocion> crearPromocion(@RequestBody Promocion promo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(promocionRepository.save(promo));
    }

    @PutMapping("/admin/promociones/{id}")
    @Operation(summary = "Actualizar promoción")
    public Promocion actualizarPromocion(@PathVariable Long id, @RequestBody Promocion req) {
        Promocion p = promocionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Promoción no encontrada"));
        p.setNombre(req.getNombre());
        p.setDescripcion(req.getDescripcion());
        p.setTipo(req.getTipo());
        p.setActiva(req.isActiva());
        p.setFormatoAplicable(req.getFormatoAplicable());
        p.setCategoriaId(req.getCategoriaId());
        p.setCantidadMinima(req.getCantidadMinima());
        p.setDescuentoFijo(req.getDescuentoFijo());
        p.setDescuentoPorcentual(req.getDescuentoPorcentual());
        p.setPrecioEspecialPack(req.getPrecioEspecialPack());
        p.setAcumulable(req.isAcumulable());
        p.setIncluyeEnvioGratis(req.isIncluyeEnvioGratis());
        p.setFechaInicio(req.getFechaInicio());
        p.setFechaFin(req.getFechaFin());
        p.setProductosParticipantesIds(req.getProductosParticipantesIds());
        return promocionRepository.save(p);
    }

    @DeleteMapping("/admin/promociones/{id}")
    @Operation(summary = "Desactivar promoción")
    public ResponseEntity<Void> eliminarPromocion(@PathVariable Long id) {
        Promocion p = promocionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Promoción no encontrada"));
        p.setActiva(false);
        promocionRepository.save(p);
        return ResponseEntity.noContent().build();
    }

    // --- ÓRDENES / BOLETAS ---
    @GetMapping("/admin/ordenes")
    @Operation(summary = "Listar todas las órdenes (online y POS)")
    public List<Boleta> listarOrdenes() {
        return boletaRepository.findAllByOrderByFechaDesc();
    }

    @GetMapping("/admin/ordenes/{id}")
    @Operation(summary = "Ver detalle de boleta/orden")
    public Boleta obtenerOrden(@PathVariable Long id) {
        return boletaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Orden no encontrada"));
    }

    @PatchMapping("/admin/ordenes/{id}/estado")
    @Operation(summary = "Actualizar estado de pedido y/o pago")
    public Boleta actualizarEstadoOrden(@PathVariable Long id, @RequestBody Map<String, String> body) {
        EstadoPedido estado = body.containsKey("estadoPedido") && body.get("estadoPedido") != null
                ? EstadoPedido.valueOf(body.get("estadoPedido"))
                : null;
        String estadoPago = body.get("estadoPago");
        return ventaService.actualizarEstadoPedido(id, estado, estadoPago);
    }

    // --- USUARIOS ---
    @GetMapping("/admin/usuarios")
    @Operation(summary = "Listar usuarios del sistema")
    public List<UserSummary> listarUsuarios() {
        return usuarioRepository.findAll().stream().map(AuthController::toSummary).toList();
    }

    @GetMapping("/admin/usuarios/{id}/historial")
    @Operation(summary = "Consultar historial de compras de un usuario")
    public List<Boleta> historialUsuario(@PathVariable Long id) {
        return boletaRepository.findByUsuarioIdOrderByFechaDesc(id);
    }

    @PostMapping("/admin/usuarios")
    @Operation(summary = "Crear usuario con rol específico (ADMIN, AYUDANTE, CLIENTE)")
    public ResponseEntity<UserSummary> crearUsuario(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (usuarioRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("El correo ya existe");
        }
        Usuario u = new Usuario();
        u.setNombre(body.getOrDefault("nombre", ""));
        u.setApellido(body.getOrDefault("apellido", ""));
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(body.getOrDefault("password", "GlobalMusic2026!")));
        u.setTelefono(body.get("telefono"));
        u.setRol(RoleName.valueOf(body.getOrDefault("rol", "CLIENTE")));
        u = usuarioRepository.save(u);
        return ResponseEntity.status(HttpStatus.CREATED).body(AuthController.toSummary(u));
    }

    @PatchMapping("/admin/usuarios/{id}/rol")
    @Operation(summary = "Cambiar rol de un usuario")
    public UserSummary cambiarRol(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        u.setRol(RoleName.valueOf(body.get("rol")));
        return AuthController.toSummary(usuarioRepository.save(u));
    }

    @PutMapping("/admin/usuarios/{id}")
    @Operation(summary = "Editar datos de un usuario")
    public UserSummary actualizarUsuario(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        if (body.containsKey("nombre")) u.setNombre(body.get("nombre"));
        if (body.containsKey("apellido")) u.setApellido(body.get("apellido"));
        if (body.containsKey("telefono")) u.setTelefono(body.get("telefono"));
        if (body.containsKey("rol") && body.get("rol") != null) {
            u.setRol(RoleName.valueOf(body.get("rol")));
        }
        return AuthController.toSummary(usuarioRepository.save(u));
    }

    @DeleteMapping("/admin/usuarios/{id}")
    @Operation(summary = "Desactivar usuario")
    public ResponseEntity<Void> desactivarUsuario(@PathVariable Long id) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        u.setActivo(false);
        usuarioRepository.save(u);
        return ResponseEntity.noContent().build();
    }
}
