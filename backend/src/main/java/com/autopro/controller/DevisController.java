package com.autopro.controller;

import com.autopro.entity.Devis;
import com.autopro.entity.Facture;
import com.autopro.repository.DevisRepository;
import com.autopro.repository.FactureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/devis")
@RequiredArgsConstructor
public class DevisController {

    private final DevisRepository devisRepository;
    private final FactureRepository factureRepository;

    @GetMapping
    public List<Devis> getAll(
            @RequestParam(required = false) String statut,
            @RequestParam(required = false) String clientId) {
        if (statut != null && !statut.isEmpty()) {
            return devisRepository.findByStatut(statut);
        }
        if (clientId != null && !clientId.isEmpty()) {
            return devisRepository.findByClientId(clientId);
        }
        return devisRepository.findAllOrderByDateDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Devis> getById(@PathVariable String id) {
        return devisRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Devis create(@RequestBody Devis devis) {
        devis.setDate(LocalDateTime.now());
        devis.setNumero(generateNumero("DEV"));
        if (devis.getStatut() == null) {
            devis.setStatut("brouillon");
        }
        return devisRepository.save(devis);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Devis> update(@PathVariable String id, @RequestBody Devis devis) {
        return devisRepository.findById(id)
                .map(existing -> {
                    existing.setClientId(devis.getClientId());
                    existing.setClientNom(devis.getClientNom());
                    existing.setClientPrenom(devis.getClientPrenom());
                    existing.setClientAdresse(devis.getClientAdresse());
                    existing.setClientTelephone(devis.getClientTelephone());
                    existing.setClientEmail(devis.getClientEmail());
                    existing.setLignes(devis.getLignes());
                    existing.setSousTotal(devis.getSousTotal());
                    existing.setReductionTotale(devis.getReductionTotale());
                    existing.setTotalTtc(devis.getTotalTtc());
                    existing.setStatut(devis.getStatut());
                    existing.setNotes(devis.getNotes());
                    return ResponseEntity.ok(devisRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/convert-to-facture")
    public ResponseEntity<Facture> convertToFacture(@PathVariable String id) {
        return devisRepository.findById(id)
                .map(devis -> {
                    // Créer la facture à partir du devis
                    Facture facture = new Facture();
                    facture.setNumero(generateFactureNumero());
                    facture.setDate(LocalDateTime.now());
                    facture.setDevisId(devis.getId());
                    facture.setClientId(devis.getClientId());
                    facture.setClientNom(devis.getClientNom());
                    facture.setClientPrenom(devis.getClientPrenom());
                    facture.setClientAdresse(devis.getClientAdresse());
                    facture.setClientTelephone(devis.getClientTelephone());
                    facture.setClientEmail(devis.getClientEmail());

                    // Convertir les lignes de devis en lignes de facture
                    if (devis.getLignes() != null) {
                        List<Facture.LigneFacture> lignesFacture = devis.getLignes().stream()
                                .map(ligne -> {
                                    Facture.LigneFacture lf = new Facture.LigneFacture();
                                    lf.setProduitId(ligne.getProduitId());
                                    lf.setProduitNom(ligne.getProduitNom());
                                    lf.setPrixUnitaire(ligne.getPrixUnitaire());
                                    lf.setQuantite(ligne.getQuantite());
                                    lf.setReduction(ligne.getReduction());
                                    lf.setTotal(ligne.getTotal());
                                    return lf;
                                })
                                .collect(Collectors.toList());
                        facture.setLignes(lignesFacture);
                    }

                    facture.setSousTotal(devis.getSousTotal());
                    facture.setReductionTotale(devis.getReductionTotale());
                    facture.setTotalTtc(devis.getTotalTtc());
                    facture.setStatut("en_attente");
                    facture.setNotes(devis.getNotes());

                    Facture savedFacture = factureRepository.save(facture);

                    // Mettre à jour le statut du devis
                    devis.setStatut("facture");
                    devisRepository.save(devis);

                    return ResponseEntity.ok(savedFacture);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (devisRepository.existsById(id)) {
            devisRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private String generateNumero(String prefix) {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = devisRepository.count() + 1;
        return String.format("%s-%s-%04d", prefix, date, count);
    }

    private String generateFactureNumero() {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = factureRepository.count() + 1;
        return String.format("FAC-%s-%04d", date, count);
    }
}
