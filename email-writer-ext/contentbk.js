//help inject button to gmail compose and its UI
//for api calls and implementing the extension

console.log("Email writer extension- content script loaded")

function findComposeToolbar() {
    const selectors = [//selectors representing the toolbar only
        '.btC',
        '.aDh',
        '[role="toolbar"]',
        '.gU.Up'
    ];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);//whichever code is matching the selector this will return the div
        if (toolbar) {
            return toolbar;
        }
        return null;
    }
}

function createAIButton() {
    //button that exactly resembles the gmail's inbuilt button
   const button = document.createElement('div');//as the gmail button is represented as a div so we are replicating it
   button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';//from the gmail button classes
   button.style.marginRight = '8px';
   button.innerHTML = 'AI Reply';
   button.setAttribute('role','button');
   button.setAttribute('data-tooltip','Generate AI Reply');
   return button;
}

function getEmailContent() {
    //get email content, trim it and send it back

    const selectors = [
        '.h7',
        '.a3s.aiL',
        '.gmail_quote',
        '[role="presentation"]'
    ];
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            return content.innerText.trim();
        }
        return '';
    }
}

function injectButton(params){
    //create button, inject button and 
    //query bakcend api to get the email content and tone
    //show generated reply to user
    const existingButton = document.querySelector('.ai-reply-button');//ai reply button is the class
        if (existingButton) existingButton.remove();

        const toolbar = findComposeToolbar();//the bottom toolbar where we are injecting the button
        if (!toolbar) {//if toolbar doesnt exist
            console.log("Toolbar not found");
            return;
        }

        console.log("Toolbar found, creating AI button");
        const button = createAIButton();
        button.classList.add('ai-reply-button');//add a classlist to the button which is the ai button reply
//add a event listener to the button
        button.addEventListener('click', async () => {//backend api call to get the response and inject to the DOM
            try {
                button.innerHTML = 'Generating...';
                button.disabled = true;

                const emailContent = getEmailContent();
                const response = await fetch('http://localhost:8080/api/email/generate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        emailContent: emailContent,
                        tone: "professional"
                    })
                });

                if (!response.ok) {
                    throw new Error('API Request Failed');
                }

                const generatedReply = await response.text();
                const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

                if (composeBox) {
                    composeBox.focus();//add on this compose box
                    document.execCommand('insertText', false, generatedReply);
                    //execcommand is a method to mimic user actions like typing, without directly modifying the DOM
                } else {
                    console.error('Compose box was not found');
                }
            } catch (error) {
                console.error(error);
                alert('Failed to generate reply');
            } finally {
                button.innerHTML = 'AI Reply';
                button.disabled =  false;
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);//add in the beginning on the toolbar
}
//use mutationObserver to look for change in DOM without page reloads
//like when we press compose new for an email, the page does not reload but url changes and a new pop up email box appears
//watch for changes in the DOM tree and do what is required
//select a node that will be observed for mutations, specify configuration, keep true for attributes you want to observe
//specify callback option you wnat to execute when mutations are observed(changes based on config when DOm changes are seen)
//disconnect when you want to stop observing
//one to watch the changes to DOM whenever the compose window is added so that we can inject that button
//second will watch the url changes if there are dynamic navigation without full page reloads
//mutations are the list of changes that have occured in the browser, loop through these mutations
//Mutation observer is a browser API that looks for changes in the DOM as we want to detect the new comppose window so that we can inject the ai compose button
const observer= new MutationObserver((mutations)=>{
    for (const mutation of mutations){
        //every mutation in the list of mutations has a property called addednodes that contains the nodes asdded to the dom
        const addedNodes= Array.from(mutation.addedNodes);//for every mutation, you have a addednodes property that is accessed by the period
        //the addednodes property have added nodes property of each mutation array contains the nodes that were added to the do
        //we are taking these added nodes and converting into an array
        //whenever a pop up is added, DOM is modified and the nodes are added and the Mutation observer watches for these changes 
        //and we need to compare these changes with the selectors like role="dialog"
        //so you can ad the buttons whether in an inline compose or compose in popup
        const hasComposeElements= addedNodes.some( node => 
            node.nodeType === Node.ELEMENT_NODE &&//some checks if atleast one node in the array meets the condition//if this node is equal to element node
             (node.matches('.aDh, .btC, [role="dialog"]') || node.querySelector('.aDh, .btC, [role="dialog"]'))
        );

        if (hasComposeElements) {
            console.log("Compose Window Detected1");
            setTimeout(injectButton, 500);//allows all gmail compose components to be fully loaded before we try to inject the button
        }
    }
});
observer.observe(document.body, {
    childList: true,//look for addition or removal of achild items
    subtree: true//look for changs in all descendatnts and not just direct childeren
});
