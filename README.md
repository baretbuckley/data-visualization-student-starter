# Verctorization Performance Visualization

This project is a visualization of the performance improvements of SIMD vectorization. The project spawned from a compiler project I had worked on earlier that focused on the implementation of SIMD in LLVM. In order to evaluate the project I had used the Eigen library benchmark to demonstrate the performance with and without SIMD vectorization. The reason the library was ideal for this is that matrix operations are well suited for SIMD operations. While using the benchmark for the task worked fine, it made it was difficult to parse the results and determine which benchmarks showed the most change and required manually scrolling through the resulting json blobs.

This task was what spawned this project which serves to simplify that process and make looking through the different benchmarks a simple task. While the exact purpose has moved from evaluating my compiler extension, it now aims to show how the performance improvements compare from hand-vectorization and auto-vectorization compared to the non SIMD optimized code.

## What is SIMD?

SIMD, standing for "single instruction multiple data" is a class of instruction which allows processing multiple bits of data with one instruction. In practice this means the CPU will store multiple integers into "vectors" or lists (i.e. vectorization). Then the cpu can work on the whole vector of integers at once without spending time on additional instructions to work on each one individually. Typically in modern CPU's this is done with a vector width of upto 512 bits (16 ints). This isn't very useful for sporadic or one off operations, but for highly iterative tasks like adding together two arrays, this can result it completing the operation in a fraction of the time.

## Methods of Vectorization

When talking about vectorization, the process of converting code to use SIMD operations, there are really two main ways of doing this, by hand or automatically by the compiler. The first way is called hand-vectorization and can result in the largest performance gains, however requires manually reworking and modifying the code, taking requiring time and expertise. The alternative is the second way called auto-vectorization. This method of vectorization is done by the compiler and so doesn't require extra time or know-how to do. The drawback however is the compiler is limited in the context it has of the code, so can't take advantage of as many cases as a programmer could.


## Visualizing the Difference

This takes us to the visualizaition project. Understanding difference between auto- and hand-vectorization, it is rather simple to see how the performance gains could be different, but it doesn't answer how different they are and how can it can vary between operations. This is the purpose of this visualization. It takes the Eigen library's benchmarking framework and applies it between Eigen's autovectorized code (what it defaults to), only auto-vectorized, and scalar non-vectorized performance

From the beginning the goal of the project was to alow some user to explore the big picture of performance as well as being able to zoom into particular operations. The ability for both is necessary as the benchmark being used offers hundreds of distinct operations to benchmark, so any subset of them would either to many to view them all together, or too few to capture all that the benchmark has to show. In order to than avoid having to choose between the two drawback, it was ealy on decsided to have two modes of viewing the data. A interactive bar chart would allow exploring different categories and sub-categories of operations with each operation averaged together. A user could then drill down through the categories, and finally enter the second mode and view a line-chart of a specific operation over different matrix sizes.


## Data Processing

While the benchmark framework provided a good base of data, it still needed to be reworked to get it into a format good enough to easily read in and display. 

The first stage was creating a script to run automatically run the benchmarks. Fortunately its already set up where the operations are grouped together in sub-categories each of which are further grouped into a handful of categories. What needed to change however is unifying the tested matrix sizes between operations, as the benchmark was created to look at them individually they chose differing sizes for each operation, but for our purposes we needed to align them so that they could be then averaged together over different operations. Finally they could then be ran three times changing the cmake settings for each type of vectorization.

But the data still isn't quite ready yet. The benchmark framework embeds the some meta data into the name of the operation, but we want all runs of the same operation to have the same name to reference. This metadata was encoded as a postfix and depending on operation could include the matrix size, operation type (float, double, etc.), and operating mode. The solution was the build a python script which could take in regex descriptions of those postfixes and extract and process the metatdata adding it as a new fields in the csv. While the script was very adaptable to different operations, it still needed to be modified for each operation used to account for the exact metadata included and how its formatted.


## Making the Visualzation


Now that the data sourcing has been resolved, the visualization could actually be made. The first step starting with only a few operations and making the bar chart to show the difference in performance. This was my my first introduction to working on webdev and so it mostly served as a learning experience to introduce myself to the workflow. I went through several iterations of how to present the data, but ended up on a mirrored bar chart with one side showing the auto-vectorization performance relative to the scalar, and the mirrored side would show the hand-vectorization relative to the scalar. I then added the ability to drill into sub-categories allowing different levels of granularity into the data. The visualization would start from the highest level looking at the different top-level categories, then could double-click a barchart to drill into a category and see the performance of each sub-category, and then finally the user could drill one level deeper to see each operation making up the sub-category.

<img width="1916" height="907" alt="vis_barchart" src="https://github.com/user-attachments/assets/d7df1cc4-07f2-4714-991e-6103a1fae85c" />

Next was adding the second visualization mode. This meant adding a another level for the user to drill into, so that the user can expand an individual operation and view it as a line-graph over differing matrix sizes. Then to add some more interaction I added a mouse follower that would snap to the nearest data point in the graph and a tooltip to show the exact matrix size and the speedups at that matrix size. Then iterating on it I slowly improved it by reformatting it, such as by changing the axis for the matrix size to be logarithmic to better reflect the data. The notable addition made to the project was in adding a tooltip which would highlight the closest matrix size tested and show the average at that point to the right of the graph. And by clicking and dragging the user could brush over a portion and get the average over a range of tested matrix sizes.

<img width="1912" height="901" alt="image" src="https://github.com/user-attachments/assets/9ab14b0d-67bc-497e-81e6-c964e1b61953" />


## Extending the visualization

Finally after having completed the visualization and meeting the core goal of the project. I explored other additions and modifications to better improve the user experience of the graph.

The biggest addition I made is adding a third mode. Because it had limited ability to compare between operations while also viewing the matrix sizes. I added a new mode called "comparison mode" when viewing the operations inside a sub-category. While the user can continue to view it as a series of bar-charts, the additional mode allows it to be re-displayed as line-graphs showing all operations. This allows for more direct comparisons. The comparison mode was set up similarly to the line-graph mode discussed above, however instead of directly comparing an operation's hand vs auto-vectorized performance, it sets each operation side by side and places the auto- and hand-vectorized on a mirrored graph to prevent it from being overly clustered. For keeping each operation distinct I added a color pallet of approximately 8 colors and rotated through them for each operation. However, if there are sufficiently many operations being shown it will cause overlap in colors, and so I had the visualization highlight an operation when hovering over it to allow the user to better understand which operation was which line.

<img width="1881" height="900" alt="image" src="https://github.com/user-attachments/assets/3cecaed3-97e8-4d69-8ee7-af4c6739eb78" />

As an addition to the UI I added a light/dark mode button to allow changing the visualization's color scheme. I constructed a config interface for specifying each color used in the website. An object of that interface would then be passed around to all function which handling displaying and is referenced for colors. This way modifying tweaking the color pallet used didn't require manually modifying each function responsible for displaying to match the change. And so from that I could easily add a new state variable for storing the selected config, and upon selecting the light/dark mode button, I could swap the config value stored, all parts of the visualization would change to reflect that. The control even extended to color pallets for the graphs as swapping between dark and light mode, different colors would become more or less noticeable from the background making it so there's no one size fits all.

<img width="1885" height="896" alt="image" src="https://github.com/user-attachments/assets/bdd42e07-cf18-41a3-8f48-86f4371414ef" />

I had also explored other additions such as a search option for to  explore and look for a certain operation or category. However this was limited in performance as I had implemented it manually using a fairly naive algorithm causing slow downs. While I could've taking steps to optimized I ultimately removed the feature as it would've had little benefit for the visualization and different variations of operations names (e.g. sum / add) limited the effectiveness of the search.


## Last Words

Through this project I was able to meet my intended goals of providing a intuitive visualization for exploring the operation performance of vectorization methods. In addition I accomplished my personal goal in gaining a workable knowledge of webdev. 
