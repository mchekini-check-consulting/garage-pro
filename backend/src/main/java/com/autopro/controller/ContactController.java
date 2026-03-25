package com.autopro.controller;

import com.autopro.entity.Contact;
import com.autopro.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {

    private final ContactRepository contactRepository;

    @GetMapping
    public List<Contact> getAll(@RequestParam(required = false) Boolean unreadOnly) {
        if (Boolean.TRUE.equals(unreadOnly)) {
            return contactRepository.findByLuFalse();
        }
        return contactRepository.findAll();
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount() {
        return Map.of("count", contactRepository.countByLuFalse());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Contact> getById(@PathVariable String id) {
        return contactRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Contact create(@RequestBody Contact contact) {
        contact.setLu(false);
        contact.setCreatedAt(LocalDateTime.now());
        return contactRepository.save(contact);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Contact> update(@PathVariable String id, @RequestBody Contact contact) {
        return contactRepository.findById(id)
                .map(existing -> {
                    existing.setNom(contact.getNom());
                    existing.setEmail(contact.getEmail());
                    existing.setTelephone(contact.getTelephone());
                    existing.setMessage(contact.getMessage());
                    existing.setLu(contact.getLu());
                    return ResponseEntity.ok(contactRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Contact> markAsRead(@PathVariable String id) {
        return contactRepository.findById(id)
                .map(existing -> {
                    existing.setLu(true);
                    return ResponseEntity.ok(contactRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (contactRepository.existsById(id)) {
            contactRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
