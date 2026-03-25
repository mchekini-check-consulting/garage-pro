package com.autopro.repository;

import com.autopro.entity.Facture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FactureRepository extends JpaRepository<Facture, String> {
    List<Facture> findByStatut(String statut);

    List<Facture> findByClientId(String clientId);

    List<Facture> findByDevisId(String devisId);

    @Query("SELECT f FROM Facture f ORDER BY f.date DESC")
    List<Facture> findAllOrderByDateDesc();

    @Query("SELECT COALESCE(SUM(f.totalTtc), 0) FROM Facture f WHERE f.statut = 'payee'")
    java.math.BigDecimal getTotalPaid();
}
