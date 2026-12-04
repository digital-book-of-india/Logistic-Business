
require('dotenv').config();
const { generateCertificate, generateCertificateId } = require('./services/certificateService');
const sendEmail = require('./utils/sendEmail');
const path = require('path');
const fs = require('fs');

async function testCertificate() {
    console.log('--- STARTING CERTIFICATE TEST ---');
    
    try {
        const dummyData = {
            businessName: "PRABHJOT DIGITAL SOLUTIONS",
            certificateId: generateCertificateId(),
            verificationDate: new Date(),
            validTill: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
            dbiBusinessId: "6a066cc7379ea078125510e0",
            ownerName: "Prabhjot Singh"
        };

        console.log('Generating PDF for:', dummyData.businessName);
        const certResult = await generateCertificate(dummyData);
        console.log('PDF Generated at:', certResult.certificatePath);

        const emailOptions = {
            email: "prabhjotwork2004@gmail.com",
            subject: "DBI Test Certificate - Final Review",
            html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #ddd;border-radius:10px;">
                    <h2 style="color:#0F2A44;text-align:center;">DBI Certificate Test</h2>
                    <p>Bhai, ye tera final certificate template test hai.</p>
                    <p><strong>Business Name:</strong> ${dummyData.businessName}</p>
                    <p><strong>Certificate ID:</strong> ${dummyData.certificateId}</p>
                    <p><strong>DBI ID:</strong> DBI-BUS-${dummyData.dbiBusinessId.slice(-8).toUpperCase()}</p>
                    <p>Please check the attachment for alignment and design.</p>
                </div>
            `,
            attachments: [
                {
                    filename: `Test-Certificate-${dummyData.certificateId}.pdf`,
                    path: certResult.certificatePath,
                    contentType: 'application/pdf'
                }
            ]
        };

        console.log('Sending Email to:', emailOptions.email);
        await sendEmail(emailOptions);
        console.log('--- TEST COMPLETED SUCCESSFULLY ---');
        
    } catch (err) {
        console.error('--- TEST FAILED ---');
        console.error(err);
    }
}

testCertificate();
