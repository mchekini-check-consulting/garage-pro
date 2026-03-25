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
@Table(name = "commandes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Commande {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true)
    private String numero;

    private LocalDateTime date = LocalDateTime.now();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<LigneCommande> produits;

    @Column(precision = 10, scale = 2)
    private BigDecimal total;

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

    @Column(nullable = false)
    private String statut = "en_attente"; // en_attente, traitee, annulee

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LigneCommande {
        private String produitId;
        private String produitNom;
        private BigDecimal produitPrix;
        private Integer quantite;
        private String photo;
    }
}
