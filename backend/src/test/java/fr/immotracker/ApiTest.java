package fr.immotracker;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

/** Base des tests d'API : vraie base PostgreSQL (Testcontainers), utilisateur connecté. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfig.class)
@WithMockUser
public abstract class ApiTest {

    @Autowired
    protected MockMvc mvc;

    protected static MockHttpServletRequestBuilder postJson(String url, String json) {
        return post(url).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json);
    }

    protected static MockHttpServletRequestBuilder putJson(String url, String json) {
        return put(url).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json);
    }

    protected static MockHttpServletRequestBuilder deleteReq(String url) {
        return delete(url).with(csrf());
    }

    /** Extrait le champ "id" d'une réponse JSON simple. */
    protected static long idOf(String json) {
        var m = java.util.regex.Pattern.compile("\"id\"\\s*:\\s*(\\d+)").matcher(json);
        if (!m.find()) throw new IllegalStateException("pas d'id dans " + json);
        return Long.parseLong(m.group(1));
    }

    public static final String PROPERTY_WITH_LOAN = """
            {"name":"T2 Lyon 3e","address":"12 rue Paul Bert","postalCode":"69003","city":"Lyon",
             "surfaceM2":45.5,"type":"T2","constructionYear":1975,
             "purchaseDate":"2025-01-10","purchasePrice":25000000,
             "notaryFees":1800000,"agencyFees":0,"fileFees":100000,"guaranteeFees":200000,
             "annualPropertyTax":90000,"notes":null,
             "loan":{"bank":"Banque X","principal":20000000,"annualRate":3.5,"durationMonths":240,
                     "firstPaymentDate":"2025-02-15","monthlyInsurance":2000}}
            """;

    public static final String PROPERTY_NO_LOAN = """
            {"name":"Studio Grenoble","city":"Grenoble","purchaseDate":"2024-06-01","purchasePrice":9000000,
             "notaryFees":700000,"agencyFees":0,"fileFees":0,"guaranteeFees":0,"loan":null}
            """;
}
