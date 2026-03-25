package com.autopro.repository;

import com.autopro.entity.Devis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DevisRepository extends JpaRepository<Devis, String> {
    List<Devis> findByStatut(String statut);

    List<Devis> findByClientId(String clientId);

    @Query("SELECT d FROM Devis d ORDER BY d.date DESC")
    List<Devis> findAllOrderByDateDesc();

    long countByStatut(String statut);
}
