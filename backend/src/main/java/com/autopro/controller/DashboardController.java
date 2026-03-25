package com.autopro.controller;

import com.autopro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ClientRepository clientRepository;
    private final ProduitRepository produitRepository;
    private final CommandeRepository commandeRepository;
    private final DevisRepository devisRepository;
    private final FactureRepository factureRepository;
    private final MouvementStockRepository mouvementStockRepository;

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("clientsCount", clientRepository.count());
        stats.put("produitsCount", produitRepository.count());
        stats.put("produitsEnStock", produitRepository.findByStockGreaterThan(0).size());
        stats.put("commandesEnAttente", commandeRepository.findByStatut("en_attente").size());
        stats.put("devisEnAttente", devisRepository.countByStatut("brouillon") + devisRepository.countByStatut("envoye"));
        stats.put("facturesEnAttente", factureRepository.findByStatut("en_attente").size());

        BigDecimal caCommandes = commandeRepository.getTotalRevenue();
        BigDecimal caFactures = factureRepository.getTotalPaid();
        stats.put("chiffreAffaires", caCommandes.add(caFactures));

        stats.put("alertesStock", produitRepository.findLowStock(5).size());
        stats.put("derniersMouvements", mouvementStockRepository.findRecentMovements(10));

        return stats;
    }
}
