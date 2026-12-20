package fr.immotracker.property;

import fr.immotracker.ApiTest;
import org.junit.jupiter.api.Test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PropertyControllerTest extends ApiTest {

    @Test
    void createWithLoanComputesDownPaymentAndMonthlyPayment() throws Exception {
        mvc.perform(postJson("/api/properties", PROPERTY_WITH_LOAN))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.city").value("Lyon"))
                // 25 000 000 + 2 100 000 de frais − 20 000 000 empruntés
                .andExpect(jsonPath("$.downPayment").value(7_100_000))
                .andExpect(jsonPath("$.loan.monthlyPayment").value(115_992))
                .andExpect(jsonPath("$.loan.remainingPrincipal").isNumber());
    }

    @Test
    void putWithNullLoanRemovesLoan() throws Exception {
        String body = mvc.perform(postJson("/api/properties", PROPERTY_WITH_LOAN))
                .andReturn().getResponse().getContentAsString();
        long id = idOf(body);
        mvc.perform(putJson("/api/properties/" + id, PROPERTY_WITH_LOAN.replaceAll("(?s)\"loan\":\\{.*}", "\"loan\":null}")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.loan").doesNotExist());
        mvc.perform(get("/api/properties/" + id))
                .andExpect(jsonPath("$.loan").doesNotExist())
                .andExpect(jsonPath("$.downPayment").value(27_100_000));
    }

    @Test
    void deleteThenGetReturns404() throws Exception {
        long id = idOf(mvc.perform(postJson("/api/properties", PROPERTY_NO_LOAN))
                .andReturn().getResponse().getContentAsString());
        mvc.perform(deleteReq("/api/properties/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/properties/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void missingCityReturns400WithFieldError() throws Exception {
        mvc.perform(postJson("/api/properties", PROPERTY_NO_LOAN.replace("\"city\":\"Grenoble\",", "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.city").isString());
    }

    @Test
    void listReturnsCreatedProperties() throws Exception {
        mvc.perform(postJson("/api/properties", PROPERTY_NO_LOAN)).andExpect(status().isCreated());
        mvc.perform(get("/api/properties"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name == 'Studio Grenoble')]").exists());
    }
}
