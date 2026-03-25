package com.autopro.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "produits")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Produit {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String nom;

    @Column(name = "code_produit")
    private String codeProduit;

    private String reference;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "categorie_id")
    private String categorieId;

    @Column(name = "prix_achat", precision = 10, scale = 2)
    private BigDecimal prixAchat;

    @Column(name = "prix_vente", precision = 10, scale = 2)
    private BigDecimal prixVente;

    @Column(nullable = false)
    private Integer stock = 0;

    private String photo;

    @Column(name = "photo_secondaire_1")
    private String photoSecondaire1;

    @Column(name = "photo_secondaire_2")
    private String photoSecondaire2;

    @Column(name = "photo_secondaire_3")
    private String photoSecondaire3;
}
