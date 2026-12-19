package fr.immotracker.cashflow;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CashflowController {

    private final CashflowService service;

    public CashflowController(CashflowService service) {
        this.service = service;
    }

    @GetMapping("/properties/{id}/cashflow")
    public CashflowSummary property(@PathVariable long id) {
        return service.forProperty(id);
    }

    @GetMapping("/dashboard")
    public DashboardDto dashboard() {
        return service.dashboard();
    }
}
