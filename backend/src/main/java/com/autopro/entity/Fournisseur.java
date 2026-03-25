package com.autopro.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "fournisseurs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Fournisseur {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "raison_sociale", nullable = false)
    private String raisonSociale;

    @Column(name = "nom_contact")
    private String nomContact;

    @Column(name = "prenom_contact")
    private String prenomContact;

    private String email;

    private String telephone;

    private String localisation;
}
