# Battery Place Market — Online Menu & Pickup Ordering

A mobile-friendly digital menu and non-subscription pickup ordering web app with a live counter tablet order queue for Battery Place Market.

**Partner:** Battery Place Market (77 Battery Place, NY) · **Partner's role:** Manager / Owner  
**Team:** Christian Gonzalez · **Course:** CMP 464/343 Product 2 · **Last updated:** [12-16-26]  
**Live demo:** [Add Vercel URL after deployment]

---

## 1. About the Partner
**Battery Place Market** is an independent neighborhood gourmet grocery, deli, and coffee shop at 77 Battery Place in Battery Park City, New York. They serve local residents, office workers, and commuters who rely on quick breakfast, lunch, and everyday coffee pickups. The store wants to give non-subscription customers a clear view of their menu and prices—especially all-day breakfast—and let them order ahead without slowing down counter service.

---

## 2. Discovery Log

### Conversation #1 · [12-11-26] · in person · with [Owner / Manager]
* **Their goals:** Let regular non-subscription customers see the full menu (including prices and all-day breakfast) and place pickup orders ahead of time without slowing down walk-in counter service.
* **How the work happens today:** Customers without a MealPal subscription have to walk in and wait at the counter to see items, ask prices, and order. The store no longer uses a public phone line for call-in orders.
* **Pain points (how often · what it costs):**
  * **No non-subscription order-ahead option:** Happens daily during breakfast and lunch rushes; non-MealPal customers who want quick pickup either wait in line or walk away.
  * **Repeated price & menu questions at the counter:** Happens frequently throughout the day; customers don't realize the market's prices are competitive for the neighborhood or that breakfast is served all day, slowing down counter flow.
* **Tools they use now:** MealPal (subscription pickup only), in-store menu boards, and standard counter POS.
* **What they've tried / wish existed:** They rely on MealPal for prepaid subscription pickups, and want a straightforward menu and pickup system that works with a simple tablet screen at the counter.
* **Best quote:** *"We have MealPal for people who want to pay and pickup, the thing with them is it's a subscription—and we don't have a phone number anymore."*

### Conversation #2 · [12-12-26] · in person · with [Owner / Manager]
* **What we showed:** The one-page Solution Brief (Section 8) outlining the mobile menu, pickup order cart, and live counter order screen.
* **Their reaction & decisions:** Confirmed that highlighting **All-Day Breakfast** first directly addresses customers not knowing it's served all day, followed by **Paninis**, **Sandwiches**, and their larger **Coffee** selection.
* **Menu priority & layout confirmed:**
  1. **All-Day Breakfast** (featured top section + badge)
  2. **Paninis**
  3. **Sandwiches**
  4. **Coffee** (larger drink selection—needs clear hot/iced or size/style grouping)
* **Hardware / counter setup:** Kept flexible for any counter browser device (iPad, Android tablet, or spare counter screen) without requiring dedicated hardware.
* **Best quote:** *"Breakfast first, then paninis and sandwiches at the bottom—and coffee too, since that's a bigger selection."*

---

## 3. Workflow Map (today)

```mermaid
flowchart TD
    A[Customer wants breakfast or lunch from Battery Place Market] --> B{Has MealPal subscription?}
    B -- Yes --> C[Orders fixed MealPal option & picks up]
    B -- No --> D[❌ Cannot check menu/prices or order ahead - no public phone]
    D --> E[Walks into store & waits in counter line]
    E --> F[🔁 Staff repeatedly answer price & all-day breakfast questions]
    F --> G[🔴 Customer decides & orders at counter, slowing down rush line]
    G --> H[Deli prepares food while customer waits in store]
