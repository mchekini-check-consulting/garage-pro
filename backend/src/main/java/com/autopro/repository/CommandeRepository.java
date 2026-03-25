package com.autopro.repository;

import com.autopro.entity.Commande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommandeRepository extends JpaRepository<Commande, String> {
    List<Commande> findByStatut(String statut);

    @Query("SELECT c FROM Commande c ORDER BY c.date DESC")
    List<Commande> findAllOrderByDateDesc();

    @Query("SELECT COALESCE(SUM(c.total), 0) FROM Commande c WHERE c.statut = 'traitee'")
    java.math.BigDecimal getTotalRevenue();
}
