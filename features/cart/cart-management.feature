# Scenarios that add products are @local-only: after a few add-to-cart calls the store's bot protection
# blocks the CI runner. CI skips @local-only.
@KAN-9 @cart
Feature: KAN-9 · Cart management: update quantity, remove items and totals

  @smoke @local-only
  Scenario: the cart shows each product with its price, quantity, line total and the cart total
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
    When I open the cart page
    Then the cart lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |
    And the cart total is "£55.00"

  @smoke @local-only
  Scenario: updating the quantity updates the line total, the cart total and the counter
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
    When I open the cart page
    Then the header cart counter shows 1
    When I update the "Grey jacket" quantity to "3"
    Then the cart lists only these products:
      | product     | price  | quantity | total   |
      | Grey jacket | £55.00 | 3        | £165.00 |
    And the cart total is "£165.00"
    And the header cart counter shows 3

  @local-only
  Scenario: updating the quantity to 0 removes the product
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
      | Noir jacket |
    When I open the cart page
    Then the cart has 2 lines
    When I update the "Noir jacket" quantity to "0"
    Then the cart lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |
    And the cart total is "£55.00"
    And the header cart counter shows 1

  @local-only
  Scenario: removing a product keeps the others
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
      | Noir jacket |
    When I open the cart page
    Then the cart has 2 lines
    When I remove "Grey jacket" from the cart
    Then the cart lists only these products:
      | product     | price  | quantity | total  |
      | Noir jacket | £60.00 | 1        | £60.00 |
    And the cart total is "£60.00"
    And the header cart counter shows 1

  @local-only
  Scenario: with several products, the cart total equals the sum of the line totals
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
      | Noir jacket |
    When I open the cart page
    And I update the "Grey jacket" quantity to "2"
    Then the cart lists only these products:
      | product     | price  | quantity | total   |
      | Grey jacket | £55.00 | 2        | £110.00 |
      | Noir jacket | £60.00 | 1        | £60.00  |
    And the cart total is "£170.00"

  @local-only
  Scenario Outline: an invalid quantity ("<quantity>") is rejected and the cart keeps working
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
    When I open the cart page
    And I update the "Grey jacket" quantity to "<quantity>"
    Then I am still on the cart page
    And the cart lists only these products:
      | product     | price  | quantity | total  |
      | Grey jacket | £55.00 | 1        | £55.00 |
    And the cart total is "£55.00"
    And the header cart counter shows 1
    When I update the "Grey jacket" quantity to "2"
    Then the cart lists only these products:
      | product     | price  | quantity | total   |
      | Grey jacket | £55.00 | 2        | £110.00 |
    And the header cart counter shows 2

    Examples:
      | quantity |
      | -1       |
      | abc      |

  Scenario: an empty cart shows a message and a way back to the catalog
    When I open the cart page
    Then I see that my cart is empty
    And the header cart counter shows 0
    When I continue shopping from the empty cart
    Then I am on the catalog page

  @local-only
  Scenario: the order note is kept after updating the cart
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
    When I open the cart page
    And I update the order note to "Please gift wrap (QA test note)"
    Then the order note is "Please gift wrap (QA test note)"

  @local-only
  Scenario: continuing shopping from a cart with products goes back to the catalog
    Given I have added these products to the cart:
      | product     |
      | Grey jacket |
    When I open the cart page
    And I continue shopping
    Then I am on the catalog page
