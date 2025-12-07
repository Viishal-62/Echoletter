 
export const echoLetter = (data) => {
    console.log("data mila : " , data)
    const { _id, userId, title, textSummary, audioURL, createdAt } = data;

    // const formattedDate = new Date(createdAt).toLocaleDate-string('en-US', {
    //     weekday: 'long',
    //     year: 'numeric',
    //     month: 'long',
    //     day: 'numeric'
    // });
 
    const createArticlesHTML = (articles) => articles.map((article, index) => `
        <tr>
            <td style="padding: 24px 0; ${index > 0 ? 'border-top: 1px solid #374151;' : ''}">
                <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 600; color: #f9fafb;">
                    ${article.headline}
                </h3>
                <p style="margin: 0 0 12px 0; font-size: 15px; color: #d1d5db; line-height: 1.6;">
                    ${article.summary}
                </p>
                <p style="margin: 0; font-size: 13px; color: #6b7280;">
                    <strong>Source:</strong> ${article.source}
                </p>
            </td>
        </tr>
    `).join('');

    
    const createTopicsHTML = (summary) => summary.map(section => `
        <table width="100%" style="border-spacing: 0; margin-bottom: 24px;">
            <tr>
                <td style="padding-bottom: 16px;">
                    <h2 style="margin: 0; font-size: 22px; font-weight: 700; color: #a78bfa;">
                        ${section.topic}
                    </h2>
                </td>
            </tr>
            <tr><td style="border-top: 1px solid #374151; height: 1px;"></td></tr>
            ${createArticlesHTML(section.articles)}
        </table>
    `).join('');

 
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
        <title>${title}</title>
        <style>
            body { margin: 0; padding: 0; background-color: #111827; font-family: 'Inter', sans-serif; }
            .wrapper { width: 100%; table-layout: fixed; background-color: #111827; padding: 40px 10px; }
            .main { background-color: #1f2937; margin: 0 auto; width: 100%; max-width: 600px; border-spacing: 0; border-radius: 12px; color: #e5e7eb; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }
            .gradient-border { height: 4px; background: linear-gradient(90deg, #8b5cf6, #3b82f6); border-top-left-radius: 12px; border-top-right-radius: 12px; }
            @media screen and (max-width: 600px) { .main { border-radius: 0; } .gradient-border { border-radius: 0; } }
        </style>
    </head>
    <body>
        <center class="wrapper">
            <table class="main" width="100%">
                <tr><td class="gradient-border"></td></tr>
                <tr>
                    <td style="padding: 32px 32px 24px 32px; text-align: center;">
                        <h1 style="margin: 0; font-size: 30px; font-weight: 700; color: #ffffff; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                            <a href="https://your-app.com/newsletter/${_id}" style="color: #ffffff; text-decoration: none;">${title}</a>
                        </h1>
                      
                    </td>
                </tr>
                <tr>
                    <td style="padding: 16px 32px;">
                        ${createTopicsHTML(textSummary)}
                    </td>
                </tr>
                <tr>
                    <td style="padding: 16px 32px 40px 32px; text-align: center;">
                        <a href="${audioURL}" target="_blank" style="display: inline-block; padding: 15px 30px; font-size: 16px; font-weight: 600; color: #ffffff; background: linear-gradient(90deg, #8b5cf6, #3b82f6); text-decoration: none; border-radius: 8px; box-shadow: 0 4px 15px rgba(139, 92, 246, 0.3);">
                            Listen Now
                        </a>
                    </td>
                </tr>
              
            </table>
        </center>
    </body>
    </html>
    `;
};

 
