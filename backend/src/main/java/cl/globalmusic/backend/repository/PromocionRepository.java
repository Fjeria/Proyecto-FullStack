package cl.globalmusic.backend.repository;

import cl.globalmusic.backend.entity.Promocion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PromocionRepository extends JpaRepository<Promocion, Long> {
    List<Promocion> findByActivaTrueOrderByIdAsc();
}
