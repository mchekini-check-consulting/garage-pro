package com.autopro.controller;

import com.autopro.entity.Facture;
import com.autopro.repository.FactureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/factures")
@RequiredArgsConstructor
public class FactureController {

    private final FactureRepository factureRepository;

    @GetMapping
    public List<Facture> getAll(
            @RequestParam(required = false) String statut,
            @RequestParam(required = false) String clientId) {
        if (statut != null && !statut.isEmpty()) {
            return factureRepository.findByStatut(statut);
        }
        if (clientId != null && !clientId.isEmpty()) {
            return factureRepository.findByClientId(clientId);
        }
        return factureRepository.findAllOrderByDateDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Facture> getById(@PathVariable String id) {
        return factureRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Facture create(@RequestBody Facture facture) {
        facture.setDate(LocalDateTime.now());
        facture.setNumero(generateNumero());
        if (facture.getStatut() == null) {
            facture.setStatut("en_attente");
        }
        return factureRepository.save(facture);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Facture> update(@PathVariable String id, @RequestBody Facture facture) {
        return factureRepository.findById(id)
                .map(existing -> {
                    existing.setClientId(facture.getClientId());
                    existing.setClientNom(facture.getClientNom());
                    existing.setClientPrenom(facture.getClientPrenom());
                    existing.setClientAdresse(facture.getClientAdresse());
                    existing.setClientTelephone(facture.getClientTelephone());
                    existing.setClientEmail(facture.getClientEmail());
                    existing.setLignes(facture.getLignes());
                    existing.setSousTotal(facture.getSousTotal());
                    existing.setReductionTotale(facture.getReductionTotale());
                    existing.setTotalTtc(facture.getTotalTtc());
                    existing.setStatut(facture.getStatut());
                    existing.setNotes(facture.getNotes());

                    // Si le statut passe à "payee", enregistrer la date de paiement
                    if ("payee".equals(facture.getStatut()) && existing.getDatePaiement() == null) {
                        existing.setDatePaiement(LocalDateTime.now());
                    }

                    return ResponseEntity.ok(factureRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (factureRepository.existsById(id)) {
            factureRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private String generateNumero() {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = factureRepository.count() + 1;
        return String.format("FAC-%s-%04d", date, count);
    }
}
