package fr.immotracker.transaction;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long propertyId;
    private LocalDate date;
    /** Toujours > 0, le signe vient de direction. */
    private long amount;
    @Enumerated(EnumType.STRING)
    private Direction direction;
    @Enumerated(EnumType.STRING)
    private Category category;
    private String label;
    private String note;

    public long signedAmount() {
        return direction == Direction.ENTREE ? amount : -amount;
    }
}
