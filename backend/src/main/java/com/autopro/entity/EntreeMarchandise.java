package com.autopro.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "entrees_marchandise")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EntreeMarchandise {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private LocalDateTime date = LocalDateTime.now();

    private String reference;

    @Column(nullable = false)
    private String raison; // achat_fournisseur, retour_client, correction, autre

    @Column(name = "fournisseur_id")
    private String fournisseurId;

    @Column(columnDefinition = "TEXT")
    private String commentaire;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<LigneEntree> produits;

    @Column(name = "total_montant", precision = 10, scale = 2)
    private BigDecimal totalMontant;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LigneEntree {
        private String produitId;
        private String produitNom;
        private String produitReference;
        private Integer quantite;
        private BigDecimal prixUnitaire;
        private BigDecimal total;
    }
}
