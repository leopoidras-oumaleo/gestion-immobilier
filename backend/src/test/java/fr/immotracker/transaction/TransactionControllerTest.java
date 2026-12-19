package fr.immotracker.transaction;

import fr.immotracker.ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class TransactionControllerTest extends ApiTest {

    private long propertyId;

    @BeforeEach
    void createProperty() throws Exception {
        propertyId = idOf(mvc.perform(postJson("/api/properties", PROPERTY_NO_LOAN))
                .andReturn().getResponse().getContentAsString());
    }

    private String url() {
        return "/api/properties/" + propertyId + "/transactions";
    }

    private static String tx(String date, long amount, String direction, String category) {
        return """
                {"date":"%s","amount":%d,"direction":"%s","category":"%s","label":"Loyer janvier","note":null}
                """.formatted(date, amount, direction, category);
    }

    @Test
    void createThenListFilteredByCategory() throws Exception {
        mvc.perform(postJson(url(), tx("2026-01-05", 65_000, "ENTREE", "LOYER")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.propertyId").value(propertyId));
        mvc.perform(postJson(url(), tx("2026-01-10", 12_000, "SORTIE", "CHARGES_COPRO"))).andExpect(status().isCreated());

        mvc.perform(get(url()).param("category", "LOYER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].amount").value(65_000));
        mvc.perform(get(url()))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].date").value("2026-01-10"));
    }

    @Test
    void duplicateCopiesWithDatePlusOneMonth() throws Exception {
        long id = idOf(mvc.perform(postJson(url(), tx("2026-01-31", 65_000, "ENTREE", "LOYER")))
                .andReturn().getResponse().getContentAsString());
        mvc.perform(postJson("/api/transactions/" + id + "/duplicate", ""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.date").value("2026-02-28"))
                .andExpect(jsonPath("$.amount").value(65_000))
                .andExpect(jsonPath("$.category").value("LOYER"));
    }

    @Test
    void zeroAmountIsRejected() throws Exception {
        mvc.perform(postJson(url(), tx("2026-01-05", 0, "ENTREE", "LOYER")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.amount").value("Le montant doit être positif"));
    }

    @Test
    void negativeAmountIsRejected() throws Exception {
        mvc.perform(postJson(url(), tx("2026-01-05", -5, "ENTREE", "LOYER")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.amount").isString());
    }

    @Test
    void updateAndDelete() throws Exception {
        long id = idOf(mvc.perform(postJson(url(), tx("2026-01-05", 65_000, "ENTREE", "LOYER")))
                .andReturn().getResponse().getContentAsString());
        mvc.perform(putJson("/api/transactions/" + id, tx("2026-01-05", 70_000, "ENTREE", "LOYER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amount").value(70_000));
        mvc.perform(deleteReq("/api/transactions/" + id)).andExpect(status().isNoContent());
        mvc.perform(get(url())).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void unknownPropertyReturns404() throws Exception {
        mvc.perform(postJson("/api/properties/999999/transactions", tx("2026-01-05", 1, "ENTREE", "LOYER")))
                .andExpect(status().isNotFound());
    }
}
