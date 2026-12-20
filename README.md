# Gateplate

Open **index.html** in Chrome or Edge. The student prototype runs offline. The two lunch windows, the other students and the prices are simulated. Reservations are local to this browser. Reloading retains the current pass when browser storage is available.

## Try the demo

1. Choose a bowl at the library gate. Compare the shared and solo prices.
2. Reserve the fourth meal, then select **Advance to cutoff**. Simulate the rider's arrival, match your pickup code and collect the meal.
3. Start another demo and choose the hostel gate. Only two students have joined at cutoff, so the pass expires at ₹0. You can also cancel a reservation before cutoff.

**Gateplate-walkthrough.mp4** is a captioned walkthrough. **Gateplate-business-case.pdf** is the five-slide draft. Its campus validation section needs your team's real findings before submission.

## Run a short campus test

Find students near the proposed pickup point who can spare two minutes. Invite people with different lunch arrangements. Ask for permission to take anonymous notes. Make clear the prototype will not charge or place an order.

- Before showing the prototype, ask, “Tell me about the last time you considered ordering lunch on campus. What happened?”
- Present the same ₹99 paneer bowl with two options. Solo delivery comes to ₹129. Library gate pickup at 12:45 pm comes to ₹107 if four students reserve by 12:20 pm. Allow either choice or neither. Alternate which option you mention first.
- Ask the participant to try their preferred action. Record one row per person. Use a participant number, their choice, what they did and the main reason they gave. Count people who decline both in the total tested. Mark statements and observed actions separately.
- Ask, “What would stop this working on a normal class day?” Record the actual wording if they consent. Store notes locally without names, phone numbers or payment details.

Open **case.html** in a desktop browser, expand **Add your team's campus test results**, and enter the registered team name, date, sample count, outcome, observation and the design decision it informed. Print or save the updated PDF using the button. Enable background graphics and turn off browser headers and footers. Check all five pages before uploading. If your team used a different test, edit the method and comparison in the HTML to match your evidence.

## Swiggy Food MCP

The student flow uses a fixed kitchen so judges can finish it offline. The separate **discover-kitchens.mjs** utility uses the official Food MCP restaurant search to scout open restaurants around a proposed pickup point. Its results are candidates for partner conversations. They do not establish partner consent, batch capacity, pricing or pickup windows.

With Node 20+ and service access, run the command below with the campus coordinates. Use an authorised access token in the SWIGGY_MCP_TOKEN environment variable when required by the service. The example coordinates are for central Bengaluru.

```sh
node discover-kitchens.mjs biryani 12.9716 77.5946
```

The utility performs the MCP handshake, lists available tools and calls search_restaurants. It prints the returned open restaurants and their available distance and delivery-time fields. It does not create an order. The request sequence and filtering were exercised with a fixture. Live results could not be verified in the build environment. [Swiggy Food MCP reference](https://mcp.swiggy.com/builders/docs/reference/food/search_restaurants/)

## Hand in the entry

The official competition lists registration closing on 7 December 2026. The submission form specifies 22 December at 11:59 pm IST. Registered teams should use the same team name and leader email, upload the completed business case PDF and provide an accessible video link. Grant the reviewers access and test the link. The organiser requires prior approval for public showcases. [Competition rules](https://www.foodforthoughtchallenge.in/) · [Submission form](https://tally.so/r/o9RLeO)

