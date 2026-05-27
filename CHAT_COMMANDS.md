```
I'm going to build a mobile app using Claude um Expo and React Native. Should work on all devices. Scaffold me out the workspace in the current folder. Again, we don't actually have to do any of that downloading or anything like that ourselves. It'll actually just go through and do it all. And I should note, you could also just duplicate your habit tracker folder if you want to. Um and it'll just it'll scaffold it out very similarly to the habit tracker or the eample-project
```

```
I'm using an app framework where I define a core function, then a core loop, then accessory features, then minimize the surface area, and then finally add some sort of retention hook at the end. My goal is to build an app similar to Cal AI. My core function will be the ability to track your calories and then take a screenshot of a piece of food, have that sent over to an AI image processor, and then return the probable number of
calories as well as macronutrients. From there, we can add calories to our daily, you know, goal, uh, alongside protein,
carbs, and then fats. The main action to reward cycle will revolve around hitting your calorie goals on a day-to-day
basis, as well as your macro goals. Um, and also some sort of like visual stimulation every time you track and actually add something to the app
because again, the whole idea is we want to have users return to the app over and over and over again every time they they want to log a meal. In terms of
accessory features, we want a couple of things. We want the ability to uh track your progress. So, you need to be able to visualize this, see it sort of laid
out in front of you in a chart type view. Uh you need to have a calendar which sort of goes back over time so you can see what previous logged entries
were. You obviously need some sort of log in general. So, the user should be able to see everything that's going on uh historically with all of their their
uh calorie tracked features. You should be able to have a clean interface where I take the photo uh and then send it over. And then you should have some nice
sexy homepage that, you know, talks about all the various features that most people usually have in an app like this.
Terms of surface area check, we're aiming for somewhere between three to four screens. You know, we're probably going to want to have a home screen, which at a glance shows most of the functionality. We're going to want the ability to take a photo of the calories.
As mentioned, um, you're there's going to be some screen that pops up after you take the photo with the perceived nutritional information. The user should
be able to make minor adjustments to that, maybe increase the calories or protein or whatever the heck, because sometimes um, AI calorie tracking functionality via photos is not
accurate. And then finally, there needs to be a screen that allows them to track their progress, too. Uh, you should probably also add a settings page, uh,
assuming that doesn't bump us over the 5 to 7 max screen limit. And then for retention hook, you're just going to want to add push notifications to the
app to bring people back repeatedly. Um, you know, hey, have you tracked your breakfast yet? Have you tracked your lunch yet? Have you tracked your dinner yet? And so on and so forth, as well as
periodic notifications congratulating people on streaks. So build some sort of streak functionality in as well. We'll do all of this locally to start and then
eventually migrate this over to uh, you know, a database later. 
```

```
Excellent job. This looks fantastic. I'd like to add a database to this project. In addition to a database, I also want local caching so the user has very immediate and snappy experience when they use the app. We're going to be using Superbase as our app. And in addition, we're going to need to set up user authentication so that you know which user is accessing which data. Authentication would be using email and password. signup and signin steps are quired with onboarding which appears only after signup. Help me through this process.
```

```
I love the design of the app that I just screenshotted over to you. I want you to start by emulating that design. Right now, the design is pretty weak. I'd like you to upgrade it so it more or less
looks exactly like this app does, just without some minor logo things. After we're done uh modifying
the design and at least like building in like a reasonable uh library of components, etc., uh I'll modify the design so that the end result looks a little different.
```



TO GET READY FOR DEPLOYMENT

```
Review my app.json and eas.json and make sure they are ready for a production App
Store and Google Play submission. Check for missing fields, invalid values, and common mistakes.
Create eas.json if it doesn't exist. My Apple ID email is [YOUR EMAIL]. Also check that my app icon
is 1024x1024 with no transparency, and that my splash screen is set up correctly. Fix anything that's
wrong.
```