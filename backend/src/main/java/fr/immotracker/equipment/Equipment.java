package fr.immotracker.equipment;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Equipment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long propertyId;
    private String name;
    private LocalDate replacedOn;
    private Long cost;
    private String brandModel;
    private Integer warrantyMonths;
    private String note;
}
