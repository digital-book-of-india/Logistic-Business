const axios = require('axios');

class SmsService {
    constructor() {
        this.apiUrl = process.env.SMS_API_URL || 'http://nimbusit.biz/api/SmsApi/SendSingleApi';
        this.userId = process.env.SMS_USER_ID;
        this.password = process.env.SMS_PASSWORD;
        this.senderId = process.env.SMS_SENDER_ID;
        this.entityId = process.env.SMS_ENTITY_ID;
        this.templateId = process.env.SMS_TEMPLATE_ID;
    }

    async sendOTP(phone, otp) {
        try {
            // Validate credentials
            if (!this.userId || !this.password) {
                throw new Error('SMS credentials missing in environment variables');
            }

            // Construct the message as per DLT template
            const messageTemplate = `Dear User, your login One Time Password (OTP) is ${otp}. Do not disclose it to anyone for security reasons. Valid for 10 minutes. - digital book of india`;
            
            console.log(`Sending SMS to ${phone}...`);
            const response = await axios.get(this.apiUrl, {
                params: {
                    UserID: this.userId,
                    Password: this.password,
                    SenderID: this.senderId,
                    Phno: phone.length === 10 ? `91${phone}` : phone,
                    Msg: messageTemplate,
                    EntityID: this.entityId,
                    TemplateID: this.templateId,
                    FlashMsg: 0,
                    CampaignName: "OTP Verification"
                }
            });

            console.log('SMS API Response:', JSON.stringify(response.data, null, 2));

            const data = response.data;
            // Handle multiple response formats from Nimbus IT
            // Status: "OK" or ErrorCode: "000" are successful indicators
            const isSuccess = data && (
                data.Status === 'OK' || 
                data.Status === 'SUCCESS' || 
                data.ErrorCode === '000' ||
                (data.Response && data.Response.Status === 'SUCCESS')
            );

            if (isSuccess) {
                return { success: true, message: 'SMS sent successfully' };
            } else {
                // Extract error message from various possible response structures
                const errorMsg = data?.Response?.Message || data?.ErrorMessage || data?.Message || 'Failed to send SMS';
                throw new Error(errorMsg);
            }
        } catch (error) {
            console.error('SMS Service Error:', error.message);
            throw error;
        }
    }
}

module.exports = new SmsService();
