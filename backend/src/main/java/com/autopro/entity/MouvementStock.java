package com.autopro.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "mouvements_stock")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MouvementStock {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private LocalDateTime date = LocalDateTime.now();

    @Column(nullable = false)
    private String type; // entree, sortie

    private String raison; // vente, achat, retour, correction, etc.

    @Column(name = "produit_id", nullable = false)
    private String produitId;

    @Column(name = "produit_nom")
    private String produitNom;

    @Column(name = "produit_reference")
    private String produitReference;

    @Column(nullable = false)
    private Integer quantite;

    @Column(name = "prix_unitaire", precision = 10, scale = 2)
    private BigDecimal prixUnitaire;

    @Column(name = "reference_document")
    private String referenceDocument;

    @Column(name = "document_id")
    private String documentId;

    @Column(name = "stock_avant")
    private Integer stockAvant;

    @Column(name = "stock_apres")
    private Integer stockApres;
}
