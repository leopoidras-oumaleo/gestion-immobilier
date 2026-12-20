package fr.immotracker.equipment;

import fr.immotracker.property.PropertyService;
import fr.immotracker.transaction.Category;
import fr.immotracker.transaction.Direction;
import fr.immotracker.transaction.Transaction;
import fr.immotracker.transaction.TransactionRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api")
@Transactional
public class EquipmentController {

    private final EquipmentRepository repository;
    private final TransactionRepository transactions;
    private final PropertyService properties;

    public EquipmentController(EquipmentRepository repository, TransactionRepository transactions, PropertyService properties) {
        this.repository = repository;
        this.transactions = transactions;
        this.properties = properties;
    }

    @GetMapping("/properties/{pid}/equipments")
    public List<EquipmentDto> list(@PathVariable long pid) {
        properties.find(pid);
        return repository.findByPropertyIdOrderByReplacedOnDescIdDesc(pid).stream().map(EquipmentDto::of).toList();
    }

    @PostMapping("/properties/{pid}/equipments")
    @ResponseStatus(HttpStatus.CREATED)
    public EquipmentDto create(@PathVariable long pid, @Valid @RequestBody EquipmentDto dto) {
        properties.find(pid);
        Equipment e = new Equipment();
        e.setPropertyId(pid);
        dto.applyTo(e);
        repository.save(e);
        if (dto.createTransaction() && dto.cost() != null && dto.cost() > 0) {
            Transaction t = new Transaction();
            t.setPropertyId(pid);
            t.setDate(dto.replacedOn());
            t.setAmount(dto.cost());
            t.setDirection(Direction.SORTIE);
            t.setCategory(Category.TRAVAUX);
            t.setLabel(dto.name());
            transactions.save(t);
        }
        return EquipmentDto.of(e);
    }

    @PutMapping("/equipments/{id}")
    public EquipmentDto update(@PathVariable long id, @Valid @RequestBody EquipmentDto dto) {
        Equipment e = find(id);
        dto.applyTo(e);
        return EquipmentDto.of(e);
    }

    @DeleteMapping("/equipments/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        repository.delete(find(id));
    }

    private Equipment find(long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Équipement introuvable"));
    }
}
