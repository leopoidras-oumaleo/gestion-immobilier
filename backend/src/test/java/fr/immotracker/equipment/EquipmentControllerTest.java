package fr.immotracker.equipment;

import fr.immotracker.ApiTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class EquipmentControllerTest extends ApiTest {

    private long propertyId;

    @BeforeEach
    void createProperty() throws Exception {
        propertyId = idOf(mvc.perform(postJson("/api/properties", PROPERTY_NO_LOAN))
                .andReturn().getResponse().getContentAsString());
    }

    private static String dishwasher(boolean createTransaction) {
        return """
                {"name":"Lave-vaisselle","replacedOn":"2026-03-12","cost":45000,"brandModel":"Bosch SMS2",
                 "warrantyMonths":24,"note":null,"createTransaction":%s}
                """.formatted(createTransaction);
    }

    @Test
    void createWithTransactionAlsoRecordsTravauxExpense() throws Exception {
        mvc.perform(postJson("/api/properties/" + propertyId + "/equipments", dishwasher(true)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Lave-vaisselle"));
        mvc.perform(get("/api/properties/" + propertyId + "/transactions"))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].category").value("TRAVAUX"))
                .andExpect(jsonPath("$[0].direction").value("SORTIE"))
                .andExpect(jsonPath("$[0].amount").value(45_000))
                .andExpect(jsonPath("$[0].date").value("2026-03-12"))
                .andExpect(jsonPath("$[0].label").value("Lave-vaisselle"));
    }

    @Test
    void createWithoutTransactionRecordsNoExpense() throws Exception {
        mvc.perform(postJson("/api/properties/" + propertyId + "/equipments", dishwasher(false)))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/properties/" + propertyId + "/transactions")).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get("/api/properties/" + propertyId + "/equipments"))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].warrantyMonths").value(24));
    }

    @Test
    void updateAndDelete() throws Exception {
        long id = idOf(mvc.perform(postJson("/api/properties/" + propertyId + "/equipments", dishwasher(false)))
                .andReturn().getResponse().getContentAsString());
        mvc.perform(putJson("/api/equipments/" + id, dishwasher(false).replace("Lave-vaisselle", "Frigo")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Frigo"));
        mvc.perform(deleteReq("/api/equipments/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/properties/" + propertyId + "/equipments")).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void missingNameIsRejected() throws Exception {
        mvc.perform(postJson("/api/properties/" + propertyId + "/equipments", dishwasher(false).replace("\"Lave-vaisselle\"", "\"\"")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").isString());
    }
}
