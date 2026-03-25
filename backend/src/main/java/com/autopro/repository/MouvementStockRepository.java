package com.autopro.repository;

import com.autopro.entity.MouvementStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MouvementStockRepository extends JpaRepository<MouvementStock, String> {
    List<MouvementStock> findByProduitId(String produitId);

    List<MouvementStock> findByType(String type);

    @Query("SELECT m FROM MouvementStock m ORDER BY m.date DESC")
    List<MouvementStock> findAllOrderByDateDesc();

    @Query("SELECT m FROM MouvementStock m ORDER BY m.date DESC LIMIT :limit")
    List<MouvementStock> findRecentMovements(int limit);
}
