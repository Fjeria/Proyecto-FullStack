package cl.globalmusic.backend.entity;

import cl.globalmusic.backend.entity.enums.FormatoProducto;
import cl.globalmusic.backend.entity.enums.TipoPromocion;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "promocion")
public class Promocion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nombre;

    @Column(length = 300)
    private String descripcion;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TipoPromocion tipo;

    @Column(nullable = false)
    private boolean activa = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "formato_aplicable", length = 20)
    private FormatoProducto formatoAplicable;

    @Column(name = "categoria_id")
    private Long categoriaId;

    @Column(name = "cantidad_minima", nullable = false)
    private Integer cantidadMinima = 1;

    @Column(name = "descuento_fijo")
    private Integer descuentoFijo = 0;

    @Column(name = "descuento_porcentual")
    private Integer descuentoPorcentual = 0;

    @Column(name = "precio_especial_pack")
    private Integer precioEspecialPack;

    @Column(nullable = false)
    private boolean acumulable = false;

    @Column(name = "incluye_envio_gratis", nullable = false)
    private boolean incluyeEnvioGratis = false;

    @Column(name = "fecha_inicio")
    private LocalDate fechaInicio;

    @Column(name = "fecha_fin")
    private LocalDate fechaFin;

    /** IDs separados por coma para Tripacks predefinidos o productos específicos */
    @Column(name = "productos_participantes_ids", length = 500)
    private String productosParticipantesIds;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public TipoPromocion getTipo() { return tipo; }
    public void setTipo(TipoPromocion tipo) { this.tipo = tipo; }
    public boolean isActiva() { return activa; }
    public void setActiva(boolean activa) { this.activa = activa; }
    public FormatoProducto getFormatoAplicable() { return formatoAplicable; }
    public void setFormatoAplicable(FormatoProducto formatoAplicable) { this.formatoAplicable = formatoAplicable; }
    public Long getCategoriaId() { return categoriaId; }
    public void setCategoriaId(Long categoriaId) { this.categoriaId = categoriaId; }
    public Integer getCantidadMinima() { return cantidadMinima; }
    public void setCantidadMinima(Integer cantidadMinima) { this.cantidadMinima = cantidadMinima; }
    public Integer getDescuentoFijo() { return descuentoFijo; }
    public void setDescuentoFijo(Integer descuentoFijo) { this.descuentoFijo = descuentoFijo; }
    public Integer getDescuentoPorcentual() { return descuentoPorcentual; }
    public void setDescuentoPorcentual(Integer descuentoPorcentual) { this.descuentoPorcentual = descuentoPorcentual; }
    public Integer getPrecioEspecialPack() { return precioEspecialPack; }
    public void setPrecioEspecialPack(Integer precioEspecialPack) { this.precioEspecialPack = precioEspecialPack; }
    public boolean isAcumulable() { return acumulable; }
    public void setAcumulable(boolean acumulable) { this.acumulable = acumulable; }
    public boolean isIncluyeEnvioGratis() { return incluyeEnvioGratis; }
    public void setIncluyeEnvioGratis(boolean incluyeEnvioGratis) { this.incluyeEnvioGratis = incluyeEnvioGratis; }
    public LocalDate getFechaInicio() { return fechaInicio; }
    public void setFechaInicio(LocalDate fechaInicio) { this.fechaInicio = fechaInicio; }
    public LocalDate getFechaFin() { return fechaFin; }
    public void setFechaFin(LocalDate fechaFin) { this.fechaFin = fechaFin; }
    public String getProductosParticipantesIds() { return productosParticipantesIds; }
    public void setProductosParticipantesIds(String productosParticipantesIds) { this.productosParticipantesIds = productosParticipantesIds; }
}
