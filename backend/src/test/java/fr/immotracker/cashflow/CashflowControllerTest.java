package fr.immotracker.cashflow;

import fr.immotracker.ApiTest;
import fr.immotracker.property.PropertyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class CashflowControllerTest extends ApiTest {

    @Autowired
    PropertyRepository properties;

    @BeforeEach
    void emptyDatabase() {
        properties.deleteAll(); // les FK en cascade vident transactions, prêts et équipements
    }

    @Test
    void dashboardWithoutPropertiesIsEmpty() throws Exception {
        mvc.perform(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.percent").doesNotExist())
                .andExpect(jsonPath("$.series", hasSize(0)))
                .andExpect(jsonPath("$.properties", hasSize(0)));
    }

    @Test
    void dashboardAndPropertyCashflowReflectPurchaseAndRent() throws Exception {
        long id = idOf(mvc.perform(postJson("/api/properties", PROPERTY_NO_LOAN)).andReturn().getResponse().getContentAsString());
        mvc.perform(postJson("/api/properties/" + id + "/transactions",
                "{\"date\":\"2024-07-05\",\"amount\":970000,\"direction\":\"ENTREE\",\"category\":\"LOYER\"}"));

        // 9 000 000 + 700 000 de frais, puis +970 000 → total −8 730 000, soit −90 % de 9 700 000
        mvc.perform(get("/api/properties/" + id + "/cashflow"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(-8_730_000))
                .andExpect(jsonPath("$.initialOutlay").value(9_700_000))
                .andExpect(jsonPath("$.percent").value(-90.0))
                .andExpect(jsonPath("$.series[0].date").value("2024-06-01"))
                .andExpect(jsonPath("$.series[0].value").value(-9_700_000));
        mvc.perform(get("/api/dashboard"))
                .andExpect(jsonPath("$.total").value(-8_730_000))
                .andExpect(jsonPath("$.properties", hasSize(1)))
                .andExpect(jsonPath("$.properties[0].name").value("Studio Grenoble"))
                .andExpect(jsonPath("$.properties[0].total").value(-8_730_000));
    }
}
