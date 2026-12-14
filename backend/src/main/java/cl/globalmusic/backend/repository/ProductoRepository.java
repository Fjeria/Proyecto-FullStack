package cl.globalmusic.backend.repository;

import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.enums.FormatoProducto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Producto p WHERE p.id = :id")
    Optional<Producto> findByIdForUpdate(@Param("id") Long id);

    Optional<Producto> findBySku(String sku);

    List<Producto> findByCodigoBarrasAndActivoTrue(String codigoBarras);

    Optional<Producto> findByDiscogsReleaseId(Long discogsReleaseId);

    List<Producto> findByActivoTrueOrderByArtistaAscTituloAsc();

    List<Producto> findByFormatoAndActivoTrueOrderByArtistaAsc(FormatoProducto formato);

    List<Producto> findByCategoriaIdAndActivoTrue(Long categoriaId);

    List<Producto> findByEnOfertaTrueAndActivoTrue();

    @Query("SELECT p FROM Producto p WHERE p.activo = true AND p.stock <= p.stockMinimo ORDER BY p.stock ASC")
    List<Producto> findProductosCriticos();

    @Query("SELECT p FROM Producto p WHERE p.activo = true AND (" +
           "LOWER(p.artista) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.titulo) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(COALESCE(p.genero, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(COALESCE(p.sello, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(COALESCE(p.codigoBarras, '')) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(COALESCE(p.sku, '')) LIKE LOWER(CONCAT('%', :q, '%')))")
    List<Producto> searchGlobal(@Param("q") String q);
}
