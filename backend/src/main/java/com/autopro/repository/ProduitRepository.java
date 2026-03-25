package com.autopro.repository;

import com.autopro.entity.Produit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProduitRepository extends JpaRepository<Produit, String> {
    List<Produit> findByCategorieId(String categorieId);

    List<Produit> findByStockGreaterThan(Integer stock);

    @Query("SELECT p FROM Produit p WHERE p.stock < :threshold")
    List<Produit> findLowStock(Integer threshold);

    @Query("SELECT p FROM Produit p WHERE LOWER(p.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.codeProduit) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.reference) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Produit> search(String search);
}
