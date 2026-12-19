package fr.immotracker.transaction;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByPropertyIdOrderByDateDescIdDesc(Long propertyId);

    List<Transaction> findByPropertyIdAndCategoryOrderByDateDescIdDesc(Long propertyId, Category category);
}
