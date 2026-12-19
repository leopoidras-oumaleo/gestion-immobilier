package fr.immotracker.transaction;

import fr.immotracker.property.PropertyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api")
@Transactional
public class TransactionController {

    private final TransactionRepository repository;
    private final PropertyService properties;

    public TransactionController(TransactionRepository repository, PropertyService properties) {
        this.repository = repository;
        this.properties = properties;
    }

    @GetMapping("/properties/{pid}/transactions")
    public List<TransactionDto> list(@PathVariable long pid) {
        properties.find(pid);
        return repository.findByPropertyIdOrderByDateDescIdDesc(pid).stream().map(TransactionDto::of).toList();
    }

    @PostMapping("/properties/{pid}/transactions")
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionDto create(@PathVariable long pid, @Valid @RequestBody TransactionDto dto) {
        properties.find(pid);
        Transaction t = new Transaction();
        t.setPropertyId(pid);
        dto.applyTo(t);
        return TransactionDto.of(repository.save(t));
    }

    @PutMapping("/transactions/{id}")
    public TransactionDto update(@PathVariable long id, @Valid @RequestBody TransactionDto dto) {
        Transaction t = find(id);
        dto.applyTo(t);
        return TransactionDto.of(t);
    }

    @DeleteMapping("/transactions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        repository.delete(find(id));
    }

    private Transaction find(long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction introuvable"));
    }
}
