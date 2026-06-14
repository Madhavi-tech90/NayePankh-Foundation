const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
const Donation = require('../models/Donation');

// Create payment intent
exports.createPaymentIntent = async (amount, metadata = {}) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to smallest currency unit
      currency: 'inr',
      metadata: {
        ...metadata,
        organizationName: 'NayePankh Foundation'
      }
    });

    return {
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    };
  } catch (error) {
    console.error('Payment Intent error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Handle webhook events
exports.handleStripeWebhook = async (event) => {
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;

      case 'charge.refunded':
        await handleChargeRefunded(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Webhook error:', error);
    return { success: false, error: error.message };
  }
};

// Handle successful payment
async function handlePaymentSucceeded(paymentIntent) {
  try {
    const donation = await Donation.findOne({
      where: { stripePaymentIntentId: paymentIntent.id }
    });

    if (donation) {
      donation.status = 'completed';
      donation.transactionId = paymentIntent.charges.data[0]?.id;
      await donation.save();
      console.log(`✅ Payment succeeded for donation ${donation.id}`);
    }
  } catch (error) {
    console.error('Payment success handling error:', error);
  }
}

// Handle failed payment
async function handlePaymentFailed(paymentIntent) {
  try {
    const donation = await Donation.findOne({
      where: { stripePaymentIntentId: paymentIntent.id }
    });

    if (donation) {
      donation.status = 'failed';
      await donation.save();
      console.log(`❌ Payment failed for donation ${donation.id}`);
    }
  } catch (error) {
    console.error('Payment failure handling error:', error);
  }
}

// Handle refund
async function handleChargeRefunded(charge) {
  try {
    const donation = await Donation.findOne({
      where: { transactionId: charge.id }
    });

    if (donation) {
      donation.status = 'refunded';
      await donation.save();
      console.log(`💰 Donation ${donation.id} refunded`);
    }
  } catch (error) {
    console.error('Refund handling error:', error);
  }
}

// Verify Stripe configuration
exports.verifyStripeConfig = async () => {
  try {
    const account = await stripe.account.retrieve();
    console.log('✅ Stripe connected:', account.email);
    return true;
  } catch (error) {
    console.error('❌ Stripe verification failed:', error.message);
    return false;
  }
};

// Create one-time token charge (for testing)
exports.chargeCard = async (amount, token, description) => {
  try {
    const charge = await stripe.charges.create({
      amount: Math.round(amount * 100),
      currency: 'inr',
      source: token,
      description: description,
      metadata: {
        organizationName: 'NayePankh Foundation'
      }
    });

    return {
      success: true,
      chargeId: charge.id,
      status: charge.status
    };
  } catch (error) {
    console.error('Charge error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Get payment methods
exports.getPaymentMethods = async (customerId) => {
  try {
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card'
    });

    return {
      success: true,
      methods: paymentMethods.data
    };
  } catch (error) {
    console.error('Get payment methods error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Create customer (for recurring donations)
exports.createCustomer = async (email, name) => {
  try {
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: {
        organizationName: 'NayePankh Foundation'
      }
    });

    return {
      success: true,
      customerId: customer.id
    };
  } catch (error) {
    console.error('Create customer error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Setup subscription for monthly donations
exports.createSubscription = async (customerId, priceId) => {
  try {
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent']
    });

    return {
      success: true,
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret
    };
  } catch (error) {
    console.error('Create subscription error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Cancel subscription
exports.cancelSubscription = async (subscriptionId) => {
  try {
    const subscription = await stripe.subscriptions.del(subscriptionId);

    return {
      success: true,
      message: 'Subscription cancelled'
    };
  } catch (error) {
    console.error('Cancel subscription error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Get subscription details
exports.getSubscription = async (subscriptionId) => {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    return {
      success: true,
      subscription
    };
  } catch (error) {
    console.error('Get subscription error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
