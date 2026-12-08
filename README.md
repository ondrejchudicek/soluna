Visualization of Sun and Moon orbits today and in the future, anywhere on Earth.
The top left screen displays the current state on the specified coordinates, and each subsequent screen x days or months in the future, based on the mode. The third mode shows current state at random coordinates. There are also timelapse modes that when toggled start on the current state and fast forward to the future.

# Controls

F: toggles fullscreen
M: cycles through modes (monthly -> daily -> random geolocations)
T: cycles timelapse modes (1x -> 1000x -> 43200x {2 seconds per day} )
P: cycles framerate (20 -> 60 -> 4)

# Data

Each screen displays stats about the Sun and Moon:
T: local time in hours
JD: time in Julian Days
M: local month
Lat, Lon: Local Earth coordinates
p: Moon phase, 0 is new Moon, 0.5 full Moon
L: lambda, longitude in ecliptic geocentric coordinates
B: beta, latitude in ecliptic geocentric coordinates
RA: right ascension, equatorial geocentric coordinates
d: declination, equatorial geocentric coordinates
Az: azimuth
Al: altitude

# Visualization

The screen shows a view with horizontal FOV of 180° and 90° vertically.
The view faces south on the northern hemisphere and vice-versa.
The view attemts to project a half dome onto a plane, in this case half ellipse. The azimuth and altitude is converted directly to x, y coordinates first, then the top of the screen is compacted horizontally to conform to an ellipse.
Sometimes the objects arent in the available view whwn they are behind the viewer i.e. in summer when the sun sets further north. In such cases they are projected forward and rendered slightly transparent.

# Accuracy

The computation is quite simplified and only uses sin and cos functions, but should be reasonably accurate for visualization purposes.
