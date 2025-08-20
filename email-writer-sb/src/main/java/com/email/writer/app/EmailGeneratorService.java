package com.email.writer.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

//prepare this service to help us make API call for Gemini
//we are going to query Gemini model

@Service
public class EmailGeneratorService {
    private final WebClient webClient;
    //inject it from the properties file so value annotation
    @Value("${gemini.api.url}")
    private String geminiApiUrl;
    @Value("${gemini.api.key}")
    private String geminiApiKey;

    //use webclient builder instead of webclient
    public EmailGeneratorService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }


    public String generateEmailReply(EmailRequest emailRequest){


        //build the prompt for backend for gemini api
        String prompt = buildPrompt(emailRequest);
        //craft a request
//        Map<String, Object> requestBody= Map.of(
//                        k1 : "contents", new Object[]{
//                        Map.of(k1:"parts", new Object[]{
//                            Map.of(k1:"text", prompt)
//                        })
//
//        });
        Map<String, Object> requestBody= Map.of(
                "contents", new Object[]{
                Map.of("parts", new Object[]{
                Map.of("text", prompt)
                        })

        });
        //Do request and get response
        //make request in the format and get the response
        //use a web client for API request, its built on top of project reactor and gives a way to handle
        //async, non blocking HTTP requests and responses, well suited for modern reactive web applications
        //add webflux, react dependency onto pom
        String response= webClient.post()
                .uri(geminiApiUrl + geminiApiKey)
                .header("Content-Type","application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();


        //return the response
        //extract the content from the dictionary format and return the response
        return extractResponseContent(response);
    }

    private String extractResponseContent(String response) {
        try{
            //objectmapper is a tool from Jackson library that helps in working with json data
            //it can read write json data into java objects and vice versa
            ObjectMapper mapper= new ObjectMapper();
            //use JsonNode to use readTree method to turn the json response to tree like structure
            //and represents the entire json tree and using the rootNode which is the object of type jsonnode, we can navigate through the entire thing
            JsonNode rootNode= mapper.readTree(response);
            return rootNode.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();


        } catch (Exception e ){
            return "Error processing request: "+ e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt= new StringBuilder();
        //the following hardcodes professional tone if tone is not supplied in emailRequest
        prompt.append("Generate a professional email reply for the following email content. Please dont generate a subject line. ");
        if (emailRequest.getTone()!= null && !emailRequest.getTone().isEmpty()){
            prompt.append("Use a ").append(emailRequest.getTone()).append( "tone.");
        }
        prompt.append("\nOriginal email is: \n").append(emailRequest.getEmailContent());
        return prompt.toString();
    }
}
