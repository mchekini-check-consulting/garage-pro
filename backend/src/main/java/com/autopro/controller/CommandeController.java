package com.autopro.controller;

import com.autopro.entity.Commande;
import com.autopro.entity.MouvementStock;
import com.autopro.entity.Produit;
import com.autopro.repository.CommandeRepository;
import com.autopro.repository.MouvementStockRepository;
import com.autopro.repository.ProduitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/commandes")
@RequiredArgsConstructor
public class CommandeController {

    private final CommandeRepository commandeRepository;
    private final ProduitRepository produitRepository;
    private final MouvementStockRepository mouvementStockRepository;

    @GetMapping
    public List<Commande> getAll(@RequestParam(required = false) String statut) {
        if (statut != null && !statut.isEmpty()) {
            return commandeRepository.findByStatut(statut);
        }
        return commandeRepository.findAllOrderByDateDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Commande> getById(@PathVariable String id) {
        return commandeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Commande create(@RequestBody Commande commande) {
        commande.setDate(LocalDateTime.now());
        commande.setNumero(generateNumero("CMD"));
        if (commande.getStatut() == null) {
            commande.setStatut("en_attente");
        }
        return commandeRepository.save(commande);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Commande> update(@PathVariable String id, @RequestBody Commande commande) {
        return commandeRepository.findById(id)
                .map(existing -> {
                    String oldStatut = existing.getStatut();
                    existing.setProduits(commande.getProduits());
                    existing.setTotal(commande.getTotal());
                    existing.setClientNom(commande.getClientNom());
                    existing.setClientPrenom(commande.getClientPrenom());
                    existing.setClientAdresse(commande.getClientAdresse());
                    existing.setClientTelephone(commande.getClientTelephone());
                    existing.setClientEmail(commande.getClientEmail());
                    existing.setStatut(commande.getStatut());
                    existing.setNotes(commande.getNotes());

                    // Si la commande passe à "traitee", déduire le stock
                    if ("traitee".equals(commande.getStatut()) && !"traitee".equals(oldStatut)) {
                        deduireStock(existing);
                    }

                    return ResponseEntity.ok(commandeRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (commandeRepository.existsById(id)) {
            commandeRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private void deduireStock(Commande commande) {
        if (commande.getProduits() == null) return;

        for (Commande.LigneCommande ligne : commande.getProduits()) {
            produitRepository.findById(ligne.getProduitId()).ifPresent(produit -> {
                int stockAvant = produit.getStock();
                int stockApres = stockAvant - ligne.getQuantite();
                produit.setStock(Math.max(0, stockApres));
                produitRepository.save(produit);

                // Créer le mouvement de stock
                MouvementStock mouvement = new MouvementStock();
                mouvement.setDate(LocalDateTime.now());
                mouvement.setType("sortie");
                mouvement.setRaison("vente");
                mouvement.setProduitId(produit.getId());
                mouvement.setProduitNom(produit.getNom());
                mouvement.setProduitReference(produit.getReference());
                mouvement.setQuantite(ligne.getQuantite());
                mouvement.setPrixUnitaire(ligne.getProduitPrix());
                mouvement.setReferenceDocument(commande.getNumero());
                mouvement.setDocumentId(commande.getId());
                mouvement.setStockAvant(stockAvant);
                mouvement.setStockApres(Math.max(0, stockApres));
                mouvementStockRepository.save(mouvement);
            });
        }
    }

    private String generateNumero(String prefix) {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = commandeRepository.count() + 1;
        return String.format("%s-%s-%04d", prefix, date, count);
    }
}
