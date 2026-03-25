package com.autopro.repository;

import com.autopro.entity.EntreeMarchandise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EntreeMarchandiseRepository extends JpaRepository<EntreeMarchandise, String> {
    @Query("SELECT e FROM EntreeMarchandise e ORDER BY e.date DESC")
    List<EntreeMarchandise> findAllOrderByDateDesc();

    List<EntreeMarchandise> findByFournisseurId(String fournisseurId);
}
