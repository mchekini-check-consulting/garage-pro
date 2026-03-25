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
@Table(name = "factures")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Facture {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true)
    private String numero;

    private LocalDateTime date = LocalDateTime.now();

    @Column(name = "devis_id")
    private String devisId;

    @Column(name = "client_id")
    private String clientId;

    @Column(name = "client_nom")
    private String clientNom;

    @Column(name = "client_prenom")
    private String clientPrenom;

    @Column(name = "client_adresse")
    private String clientAdresse;

    @Column(name = "client_telephone")
    private String clientTelephone;

    @Column(name = "client_email")
    private String clientEmail;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<LigneFacture> lignes;

    @Column(name = "sous_total", precision = 10, scale = 2)
    private BigDecimal sousTotal;

    @Column(name = "reduction_totale", precision = 10, scale = 2)
    private BigDecimal reductionTotale;

    @Column(name = "total_ttc", precision = 10, scale = 2)
    private BigDecimal totalTtc;

    @Column(nullable = false)
    private String statut = "en_attente"; // en_attente, payee, annulee

    @Column(name = "date_paiement")
    private LocalDateTime datePaiement;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LigneFacture {
        private String produitId;
        private String produitNom;
        private BigDecimal prixUnitaire;
        private Integer quantite;
        private BigDecimal reduction;
        private BigDecimal total;
    }
}
