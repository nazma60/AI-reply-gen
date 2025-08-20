package com.email.writer.app;

import lombok.Data;

@Data
public class EmailRequest {
    private String emailContent;//the input email that needs the reply
    private String tone;//the tone of the reply you want it to be like professional, sarcastic, funny

}
