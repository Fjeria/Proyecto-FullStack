package cl.globalmusic.backend.entity;

import cl.globalmusic.backend.entity.enums.CondicionTipo;
import cl.globalmusic.backend.entity.enums.FormatoProducto;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "producto", indexes = {
        @Index(name = "idx_producto_barcode", columnList = "codigo_barras"),
        @Index(name = "idx_producto_formato", columnList = "formato")
})
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String sku;

    @Column(name = "codigo_barras", length = 40)
    private String codigoBarras;

    @Column(name = "codigo_catalogo", length = 80)
    private String codigoCatalogo;

    @Column(nullable = false, length = 150)
    private String artista;

    @Column(nullable = false, length = 200)
    private String titulo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private FormatoProducto formato = FormatoProducto.VINILO;

    private Integer anio;

    @Column(length = 120)
    private String sello;

    @Column(length = 80)
    private String pais;

    @Column(length = 100)
    private String genero;

    @Column(length = 120)
    private String estilo;

    @Enumerated(EnumType.STRING)
    @Column(name = "condicion_tipo", nullable = false, length = 20)
    private CondicionTipo condicionTipo = CondicionTipo.NUEVO;

    /** Escala Goldmine del soporte (disco/cinta), ej. M, NM, VG+, VG, POR_CONFIRMAR */
    @Column(name = "condicion_disco", length = 30)
    private String condicionDisco = "M";

    /** Escala Goldmine separada para la carátula en productos usados */
    @Column(name = "condicion_caratula", length = 30)
    private String condicionCaratula = "M";

    @Column(name = "precio_compra")
    private Integer precioCompra = 0;

    @Column(name = "precio_venta", nullable = false)
    private Integer precioVenta;

    @Column(name = "precio_oferta")
    private Integer precioOferta;

    @Column(name = "en_oferta", nullable = false)
    private boolean enOferta = false;

    @Column(nullable = false)
    private Integer stock = 0;

    @Column(name = "stock_minimo", nullable = false)
    private Integer stockMinimo = 1;

    @Column(length = 100)
    private String ubicacion;

    @Column(name = "portada_url", length = 500)
    private String portadaUrl;

    @Column(name = "contraportada_url", length = 500)
    private String contraportadaUrl;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(columnDefinition = "TEXT")
    private String tracklist;

    @Column(name = "discogs_release_id")
    private Long discogsReleaseId;

    @Column(nullable = false)
    private boolean destacado = false;

    @Column(nullable = false)
    private boolean activo = true;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @Version
    private Long version;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getCodigoBarras() { return codigoBarras; }
    public void setCodigoBarras(String codigoBarras) { this.codigoBarras = codigoBarras; }
    public String getCodigoCatalogo() { return codigoCatalogo; }
    public void setCodigoCatalogo(String codigoCatalogo) { this.codigoCatalogo = codigoCatalogo; }
    public String getArtista() { return artista; }
    public void setArtista(String artista) { this.artista = artista; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public FormatoProducto getFormato() { return formato; }
    public void setFormato(FormatoProducto formato) { this.formato = formato; }
    public Integer getAnio() { return anio; }
    public void setAnio(Integer anio) { this.anio = anio; }
    public String getSello() { return sello; }
    public void setSello(String sello) { this.sello = sello; }
    public String getPais() { return pais; }
    public void setPais(String pais) { this.pais = pais; }
    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }
    public String getEstilo() { return estilo; }
    public void setEstilo(String estilo) { this.estilo = estilo; }
    public CondicionTipo getCondicionTipo() { return condicionTipo; }
    public void setCondicionTipo(CondicionTipo condicionTipo) { this.condicionTipo = condicionTipo; }
    public String getCondicionDisco() { return condicionDisco; }
    public void setCondicionDisco(String condicionDisco) { this.condicionDisco = condicionDisco; }
    public String getCondicionCaratula() { return condicionCaratula; }
    public void setCondicionCaratula(String condicionCaratula) { this.condicionCaratula = condicionCaratula; }
    public Integer getPrecioCompra() { return precioCompra; }
    public void setPrecioCompra(Integer precioCompra) { this.precioCompra = precioCompra; }
    public Integer getPrecioVenta() { return precioVenta; }
    public void setPrecioVenta(Integer precioVenta) { this.precioVenta = precioVenta; }
    public Integer getPrecioOferta() { return precioOferta; }
    public void setPrecioOferta(Integer precioOferta) { this.precioOferta = precioOferta; }
    public boolean isEnOferta() { return enOferta; }
    public void setEnOferta(boolean enOferta) { this.enOferta = enOferta; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public Integer getStockMinimo() { return stockMinimo; }
    public void setStockMinimo(Integer stockMinimo) { this.stockMinimo = stockMinimo; }
    public String getUbicacion() { return ubicacion; }
    public void setUbicacion(String ubicacion) { this.ubicacion = ubicacion; }
    public String getPortadaUrl() { return portadaUrl; }
    public void setPortadaUrl(String portadaUrl) { this.portadaUrl = portadaUrl; }
    public String getContraportadaUrl() { return contraportadaUrl; }
    public void setContraportadaUrl(String contraportadaUrl) { this.contraportadaUrl = contraportadaUrl; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public String getTracklist() { return tracklist; }
    public void setTracklist(String tracklist) { this.tracklist = tracklist; }
    public Long getDiscogsReleaseId() { return discogsReleaseId; }
    public void setDiscogsReleaseId(Long discogsReleaseId) { this.discogsReleaseId = discogsReleaseId; }
    public boolean isDestacado() { return destacado; }
    public void setDestacado(boolean destacado) { this.destacado = destacado; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public Long getVersion() { return version; }
    public void setVersion(Long version) { this.version = version; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    @Transient
    public Integer getPrecioEfectivo() {
        return (enOferta && precioOferta != null && precioOferta > 0) ? precioOferta : precioVenta;
    }
}
