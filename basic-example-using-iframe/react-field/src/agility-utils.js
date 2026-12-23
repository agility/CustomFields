//the origin of the Agility CMS window hosting this field, learned from the message that
//carries the field's initial props. Field values are only ever posted back to that origin.
let parentOrigin = null;

const initializeField = ({ containerRef, onReady }) => {
    
    const fieldID = getUrlParameter('fieldID');
    const fieldName = getUrlParameter('fieldName');

    autoSyncFieldHeight({ containerRef, fieldName, fieldID });

    //get the field ready to wait for messages from the parent
    console.log(`${fieldName}_${fieldID} => Waiting for message from Agility CMS`)

    //open a channel to listen to messages from the CMS
    window.addEventListener("message", function (e) {

        //only accept messages from the window that embeds this field
        if (e.source !== window.parent || !e.data) return;

        //only care about these messages
        if(e.data.type === `setInitialProps_for_${fieldName}_${fieldID}`) {
            console.log(`${fieldName}_${fieldID} => auth, fieldValue received from Agility CMS, setting up field...`)
            parentOrigin = e.origin;
            onReady(e.data.message);
        } else {
            //show us the unhandled message...
            console.log(`${fieldName}_${fieldID} => IGNORING MESSAGE FROM PARENT: `, e.data)
        }
    }, false);

    //let the CMS know we are NOW ready to receive messages
    if (window.parent) {
        console.log(`${fieldName}_${fieldID} => 😀 Notifying Agility CMS this field is ready to receive messages...`)
        window.parent.postMessage({
            message: "ready",
            type: `fieldReady_for_${fieldName}_${fieldID}`
        }, "*")
    } else {
        console.log(`${fieldName}_${fieldID} => 😞 Parent window not found. You must load this within Agility CMS as an iFrame.`)
    }
}

const updateFieldValue = ({ value, fieldName, fieldID }) => {
    if (window.parent && parentOrigin) {
        window.parent.postMessage({
            message: value,
            type: `setNewValue_for_${fieldName}_${fieldID}`
        }, parentOrigin)
      } else if (window.parent) {
        console.log(`${fieldName}_${fieldID} => Agility CMS has not sent this field's initial props yet, value not sent.`)
      } else {
        console.log(`${fieldName}_${fieldID} => 😞 Can't post message to parent.`)
      }
}

const updateFieldHeight = ({ height, fieldName, fieldID }) => {
    if (window.parent) {
        window.parent.postMessage({
            message: height,
            type: `setHeight_for_${fieldName}_${fieldID}`
        }, parentOrigin || "*")
    }
}

const autoSyncFieldHeight = ({ containerRef, fieldName, fieldID }) => {
    setInterval(function() {
        updateFieldHeight({
            height: containerRef.current.offsetHeight,
            fieldName,
            fieldID
         });
    }, 100)
}

const openFlyout = ({flyoutTitle, flyoutSize, iFrameUrl, iFrameWidth, iFrameHeight }) => {
    //todo: implement function to open a flyout in the CMS and load another iframe
}

const closeFlyout = ({ flyoutID }) => {
    //todo: implement function to close a flyout in the CMS
}

const getUrlParameter = (name) => {
    name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
    var regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    var results = regex.exec(window.location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
};

export {
    initializeField,
    updateFieldValue,
    updateFieldHeight
}